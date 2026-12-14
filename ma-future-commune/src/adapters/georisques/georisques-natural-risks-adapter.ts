import type { NaturalRisksPort } from "../../hexagon";
import { NaturalRisks } from "../../hexagon";
import type { GetJson } from "../http";
import { lookupInBatches, toArray, toNumber, toRecord, toText } from "../http";

type ClayShrinkSwellExposure = NonNullable<NaturalRisks["clayShrinkSwellExposure"]>;

type NaturalDisasterEvent = NonNullable<NaturalRisks["naturalDisasterEvents"]>[number];

const API_URL = "https://georisques.gouv.fr/api/v1";

/**
 * Géorisques (Ministère de la Transition écologique): hazards, seismicity, radon, clay shrinkage,
 * and CatNat orders.
 */
export class GeorisquesNaturalRisksAdapter implements NaturalRisksPort {
	private readonly getJson: GetJson;

	public constructor(getJson: GetJson) {
		this.getJson = getJson;
	}

	/**
	 * @param risk - The `retraitGonflementArgile` entry of the commune risk report.
	 * @returns The exposure, e.g. `high` for "Risque Existant - important".
	 */
	private static toClayShrinkSwellExposure(
		risk: Record<string, unknown>,
	): ClayShrinkSwellExposure | undefined {
		if (risk.present === false) {
			return "none";
		}

		const level = toText(risk.libelleStatutCommune)?.split(" - ").at(-1)?.trim().toLowerCase();

		return level === undefined ? undefined : CLAY_EXPOSURES[level];
	}

	private static async toDisasterEvents(
		firstPage: Record<string, unknown>,
		fetchPage: (page: number) => Promise<Record<string, unknown>>,
	): Promise<readonly NaturalDisasterEvent[]> {
		const count = toNumber(firstPage.results);
		const totalPages = toNumber(firstPage.total_pages);

		if (
			count === undefined ||
			totalPages === undefined ||
			!Number.isInteger(count) ||
			!Number.isInteger(totalPages) ||
			count < 0 ||
			totalPages < 0 ||
			totalPages > 100 ||
			!Array.isArray(firstPage.data)
		) {
			throw new Error("Géorisques : pagination des arrêtés CatNat invalide");
		}

		const rows = [...toArray(firstPage.data)];

		for (let page = 2; page <= totalPages; page += 1) {
			const response = await fetchPage(page);

			rows.push(...toArray(response.data));
		}

		if (rows.length !== count) {
			throw new Error("Géorisques : liste des arrêtés CatNat incomplète");
		}

		const events = rows.flatMap((row): NaturalDisasterEvent[] => {
			const record = toRecord(row);
			const date = toText(record.date_debut_evt);
			const hazard = toText(record.libelle_risque_jo);

			return date === undefined || hazard === undefined ? [] : [{ date, hazard }];
		});

		if (events.length !== count) {
			throw new Error("Géorisques : détail des arrêtés CatNat invalide");
		}

		return events.toSorted((left, right) => {
			return right.date
				.split("/")
				.toReversed()
				.join("")
				.localeCompare(left.date.split("/").toReversed().join(""));
		});
	}

	/**
	 * Two-digit `num_risque` codes are hazard families; longer codes detail them.
	 *
	 * @param details - The `risques_detail` list of a commune.
	 * @returns The hazard family labels.
	 */
	private static toHazards(details: unknown) {
		const labels = toArray(details).flatMap((detail) => {
			const record = toRecord(detail);
			const code = toText(record.num_risque);
			const label = toText(record.libelle_risque_long);

			return code !== undefined && code.length <= 2 && label !== undefined ? [label] : [];
		});

		return [...new Set(labels)];
	}

	public async findByCityCodes(cityCodes: readonly string[]) {
		const { getJson } = this;

		const fetchData = async (path: string, cityCode: string, extra = "") => {
			const response = toRecord(
				await getJson(`${API_URL}/${path}?code_insee=${cityCode}${extra}`),
			);

			return { firstItem: toRecord(toArray(response.data)[0]), response };
		};

		return lookupInBatches({
			batchSize: 1,
			cityCodes,
			async fetchBatch([cityCode = ""]) {
				const [hazards, seismicity, radon, disasters, report] = await Promise.all([
					fetchData("gaspar/risques", cityCode),
					fetchData("zonage_sismique", cityCode),
					fetchData("radon", cityCode),
					fetchData("gaspar/catnat", cityCode, "&page=1&page_size=100"),
					fetchData("resultats_rapport_risque", cityCode),
				]);

				const disasterEvents = await GeorisquesNaturalRisksAdapter.toDisasterEvents(
					disasters.response,
					async (page) => {
						const result = await fetchData(
							"gaspar/catnat",
							cityCode,
							`&page=${page}&page_size=100`,
						);

						return result.response;
					},
				);

				const clayShrinkSwell = toRecord(
					toRecord(report.response.risquesNaturels).retraitGonflementArgile,
				);

				const zone = DIGIT_PATTERN.exec(toText(seismicity.firstItem.zone_sismicite) ?? "");

				const risks = new NaturalRisks({
					clayShrinkSwellExposure:
						GeorisquesNaturalRisksAdapter.toClayShrinkSwellExposure(clayShrinkSwell),
					hazards: GeorisquesNaturalRisksAdapter.toHazards(
						hazards.firstItem.risques_detail,
					),
					naturalDisasterCount: toNumber(disasters.response.results),
					naturalDisasterEvents: disasterEvents,
					radonPotential: toNumber(radon.firstItem.classe_potentiel),
					seismicZone: toNumber(zone?.[0]),
				});

				return [[cityCode, risks] as const];
			},
			source: "Géorisques",
		});
	}
}

const DIGIT_PATTERN = /\d/u;

const CLAY_EXPOSURES: Readonly<Record<string, ClayShrinkSwellExposure>> = {
	faible: "low",
	important: "high",
	modéré: "medium",
	moyen: "medium",
};
