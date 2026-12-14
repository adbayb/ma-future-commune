import { strFromU8, unzipSync } from "fflate";
import { MedicalAccess } from "../../hexagon/domain/medical-access";
import type { MedicalAccessPort } from "../../hexagon/ports/driven/medical-access-port";
import type { GetBytes, GetJson } from "../http";
import { lookupInBatches, toArray, toNumber, toRecord, toText } from "../http";

// DREES open data portal: one workbook with a sheet per vintage ("APL 2024").
const DATASET_URL =
	"https://data.drees.solidarites-sante.gouv.fr/api/explore/v2.1/catalog/datasets/530_l-accessibilite-potentielle-localisee-apl";

const SHEET_NAME = /^APL (\d{4})$/u;
const MAX_ARCHIVE_BYTES = 30_000_000;
const MAX_UNCOMPRESSED_BYTES = 64_000_000;

const HEADERS = {
	apl: "APL aux médecins généralistes",
	aplUnder65: "APL aux médecins généralistes de 65 ans ou moins",
	code: "Code commune INSEE",
	population: "Population standardisée",
};

// The file is keyed by arrondissement for the three cities made of several of them.
const MUNICIPALITY_CODE = /^(?:(75)1\d{2}|(69)38\d|(13)2\d{2})$/u;
const MUNICIPALITIES: Readonly<Record<string, string>> = { 13: "13055", 69: "69123", 75: "75056" };
const RELATIONSHIP = /<Relationship\b[^>]*>/gu;
const SHEET = /<sheet\b[^>]*>/gu;
const ID_ATTRIBUTE = /\bId="([^"]*)"/u;
const TARGET_ATTRIBUTE = /\bTarget="([^"]*)"/u;
const NAME_ATTRIBUTE = /\bname="([^"]*)"/u;
const RELATIONSHIP_ATTRIBUTE = /\br:id="([^"]*)"/u;
const TARGET_PREFIX = /^\/?(?:xl\/)?/u;
const TEXT_RUN = /<t\b[^>]*>([^<]*)<\/t>/gu;
const VALUE = /<v>([^<]*)<\/v>/u;

type Options = {
	getBytes: GetBytes;
	getJson: GetJson;
};

type Sums = { apl: number; aplUnder65: number; population: number };

/**
 * Potential localised accessibility (APL) to general practitioners (DREES), latest vintage. The
 * national workbook is resolved from the dataset attachments; Paris, Lyon and Marseille are the
 * population-weighted average of their arrondissements. Mayotte is not covered.
 */
export class DreesMedicalAccessAdapter implements MedicalAccessPort {
	private readonly options: Options;

	public constructor(options: Options) {
		this.options = options;
	}

	private static decodeXml(text: string) {
		return text
			.replaceAll("&lt;", "<")
			.replaceAll("&gt;", ">")
			.replaceAll("&quot;", '"')
			.replaceAll("&apos;", "'")
			.replaceAll("&amp;", "&");
	}

	private static findLatestSheet(workbook: string, relationships: string) {
		const targets = new Map<string, string>();

		for (const match of relationships.matchAll(RELATIONSHIP)) {
			const id = ID_ATTRIBUTE.exec(match[0])?.[1];
			const target = TARGET_ATTRIBUTE.exec(match[0])?.[1];

			if (id !== undefined && target !== undefined) {
				targets.set(id, target);
			}
		}

		let latest: undefined | { path: string; year: number };

		for (const match of workbook.matchAll(SHEET)) {
			const name = NAME_ATTRIBUTE.exec(match[0])?.[1] ?? "";
			const id = RELATIONSHIP_ATTRIBUTE.exec(match[0])?.[1] ?? "";
			const year = Number(SHEET_NAME.exec(DreesMedicalAccessAdapter.decodeXml(name))?.[1]);
			const target = targets.get(id);

			if (target !== undefined && year > (latest?.year ?? 0)) {
				latest = { path: `xl/${target.replace(TARGET_PREFIX, "")}`, year };
			}
		}

		if (latest === undefined) {
			throw new Error("Feuille APL introuvable dans le classeur DREES");
		}

		return latest;
	}

	private static *iterateRows(sheet: string, strings: readonly string[]) {
		for (const row of sheet.matchAll(/<row\b[^>]*>(.*?)<\/row>/gsu)) {
			const cells = new Map<string, string>();

			for (const cell of (row[1] ?? "").matchAll(
				/<c r="([A-Z]+)\d+"([^>/]*)(?:\/>|>(.*?)<\/c>)/gsu,
			)) {
				const value = VALUE.exec(cell[3] ?? "")?.[1];

				if (value !== undefined) {
					cells.set(
						cell[1] ?? "",
						cell[2]?.includes('t="s"') ? (strings[Number(value)] ?? "") : value,
					);
				}
			}

			yield cells;
		}
	}

	private static readFile(files: Record<string, Uint8Array>, name: string) {
		const file = files[name];

		if (file === undefined) {
			throw new Error(`Fichier APL invalide: ${name} manquant`);
		}

		return strFromU8(file);
	}

	private static readIndicators(archive: Uint8Array, requested: ReadonlySet<string>) {
		if (archive.byteLength > MAX_ARCHIVE_BYTES) {
			throw new Error("Classeur APL trop volumineux");
		}

		const names = new Set([
			"xl/_rels/workbook.xml.rels",
			"xl/sharedStrings.xml",
			"xl/workbook.xml",
		]);

		const files = unzipSync(archive, {
			filter: (file) => {
				return names.has(file.name);
			},
		});

		const sheetFile = DreesMedicalAccessAdapter.findLatestSheet(
			DreesMedicalAccessAdapter.readFile(files, "xl/workbook.xml"),
			DreesMedicalAccessAdapter.readFile(files, "xl/_rels/workbook.xml.rels"),
		);

		// Each vintage sheet is about 13 MB of XML: only the latest one is inflated.
		const sheets = unzipSync(archive, {
			filter: (file) => {
				return file.name === sheetFile.path && file.originalSize <= MAX_UNCOMPRESSED_BYTES;
			},
		});

		const strings = DreesMedicalAccessAdapter.readSharedStrings(
			DreesMedicalAccessAdapter.readFile(files, "xl/sharedStrings.xml"),
		);

		const columns = new Map<string, string>();
		const sums = new Map<string, Sums>();

		for (const cells of DreesMedicalAccessAdapter.iterateRows(
			DreesMedicalAccessAdapter.readFile(sheets, sheetFile.path),
			strings,
		)) {
			if (columns.size === 0) {
				// Title and notes precede the header row.
				if (
					[...cells.values()].some((text) => {
						return text.trim() === HEADERS.code;
					})
				) {
					for (const [column, text] of cells) {
						// The population header carries the year of the population ("... 2022 pour ...").
						columns.set(
							text.startsWith(HEADERS.population) ? HEADERS.population : text.trim(),
							column,
						);
					}
				}

				continue;
			}

			const get = (header: string) => {
				return cells.get(columns.get(header) ?? "");
			};

			const code = DreesMedicalAccessAdapter.toMunicipalityCode(get(HEADERS.code) ?? "");
			const apl = toNumber(get(HEADERS.apl));
			const aplUnder65 = toNumber(get(HEADERS.aplUnder65));
			const population = toNumber(get(HEADERS.population));

			if (
				!requested.has(code) ||
				apl === undefined ||
				aplUnder65 === undefined ||
				population === undefined
			) {
				continue;
			}

			// Aggregates (arrondissements) are averaged with the standardised population, as DREES advises.
			const total = sums.get(code) ?? { apl: 0, aplUnder65: 0, population: 0 };

			total.apl += apl * population;
			total.aplUnder65 += aplUnder65 * population;
			total.population += population;
			sums.set(code, total);
		}

		if (columns.size === 0) {
			throw new Error("En-têtes du fichier APL introuvables");
		}

		return [...sums]
			.filter(([, total]) => {
				return total.population > 0;
			})
			.map(([code, total]): readonly [string, MedicalAccess] => {
				return [
					code,
					new MedicalAccess({
						apl: DreesMedicalAccessAdapter.round(total.apl / total.population),
						aplUnder65: DreesMedicalAccessAdapter.round(
							total.aplUnder65 / total.population,
						),
						year: sheetFile.year,
					}),
				];
			});
	}

	private static readSharedStrings(xml: string) {
		return Array.from(xml.matchAll(/<si>(.*?)<\/si>/gsu), (item) => {
			const runs = Array.from((item[1] ?? "").matchAll(TEXT_RUN), (run) => {
				return run[1] ?? "";
			});

			return DreesMedicalAccessAdapter.decodeXml(runs.join(""));
		});
	}

	private static round(value: number) {
		return Math.round(value * 1000) / 1000;
	}

	private static toMunicipalityCode(code: string) {
		const prefix = MUNICIPALITY_CODE.exec(code)?.slice(1).find(Boolean);

		return (prefix === undefined ? undefined : MUNICIPALITIES[prefix]) ?? code;
	}

	public async findByCityCodes(cityCodes: readonly string[]) {
		const { getBytes, getJson } = this.options;

		return lookupInBatches({
			batchSize: Math.max(cityCodes.length, 1),
			cityCodes,
			async fetchBatch(batch) {
				const attachments = toArray(toRecord(await getJson(DATASET_URL)).attachments).map(
					(item) => {
						return toRecord(item);
					},
				);

				const url = attachments.find((attachment) => {
					return (toText(attachment.id) ?? "").endsWith("medecins_generalistes_xlsx");
				})?.url;

				if (typeof url !== "string") {
					throw new TypeError("Classeur APL aux médecins généralistes introuvable");
				}

				return DreesMedicalAccessAdapter.readIndicators(
					await getBytes(url),
					new Set(batch),
				);
			},
			missingRecords: "reject",
			source: "DREES (accès aux médecins)",
		});
	}
}
