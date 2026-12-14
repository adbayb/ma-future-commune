import { LandCover } from "../../hexagon/domain/land-cover";
import type { LandCoverPort } from "../../hexagon/ports/driven/land-cover-port";
import type { GetText } from "../http";
import { iterateCsv, lookupInBatches, toNumber } from "../http";

/*
 * Corine Land Cover 2018, level 1, summed per commune (OFB geoserver, WFS as CSV without geometry).
 * Classes: s1 artificialised, s2 agricultural, s3 forests and semi-natural, s4 wetlands, s5 water.
 * Areas are in square meters. Overseas communes are listed without any area and are skipped.
 */
const LAND_COVER_YEAR = 2018;

const LAND_COVER_URL =
	"https://wxs.ofb.fr/geoserver/referentiel/ows?service=WFS&version=2.0.0&request=GetFeature" +
	"&typename=referentiel:ref_omon_ocs_niv1_com_2018_aee_pol_3857&outputFormat=csv" +
	"&propertyName=insee_com,s1,s2,s3,s4,s5";

/*
 * Consumption of natural, agricultural and forest areas per commune (Cerema, portail national de
 * l'artificialisation), published on data.gouv.fr. The `datasets/r/<id>` link follows the file when
 * it is replaced. Columns `nafYYartZZ` hold the square meters consumed between 1 January of year
 * `YY` and 1 January of year `ZZ`; the latest ones are read from the header.
 */
const CONSUMPTION_URL =
	"https://www.data.gouv.fr/api/1/datasets/r/8c67a68a-bb1a-4b7e-b221-62ccfb8bc4f9";

const CONSUMPTION_YEARS = 10;
const SQUARE_METERS_PER_HECTARE = 10_000;
const ANNUAL_CONSUMPTION_COLUMN = /^naf(\d{2})art(\d{2})$/u;

type Consumption = NonNullable<LandCover["consumption"]>;

/**
 * Land use shares (Corine Land Cover) and recent consumption of natural spaces, from two national
 * files. Paris, Lyon and Marseille are published as communes in both files.
 */
export class OfbCeremaLandCoverAdapter implements LandCoverPort {
	private readonly getText: GetText;

	public constructor(getText: GetText) {
		this.getText = getText;
	}

	private static getConsumptionColumns(row: Record<string, string>) {
		return Object.keys(row)
			.flatMap((column) => {
				const years = ANNUAL_CONSUMPTION_COLUMN.exec(column);
				const lastYear = Number(years?.[2]);

				// Skips cumulated columns such as `naf09art24`.
				return years === null || lastYear - Number(years[1]) !== 1
					? []
					: [{ column, year: 2000 + lastYear }];
			})
			.toSorted((first, second) => {
				return first.year - second.year;
			})
			.slice(-CONSUMPTION_YEARS);
	}

	private static parseConsumptions(text: string, requested: ReadonlySet<string>) {
		const consumptions = new Map<string, Consumption>();
		const rows = iterateCsv(text, ";");
		const first = rows.next();

		if (first.done) {
			return consumptions;
		}

		const columns = OfbCeremaLandCoverAdapter.getConsumptionColumns(first.value);
		const [firstColumn] = columns;
		const lastColumn = columns.at(-1);

		if (firstColumn === undefined || lastColumn === undefined) {
			return consumptions;
		}

		for (const row of [first.value, ...rows]) {
			const cityCode = row.idcom ?? "";

			const values = columns.map(({ column }) => {
				return toNumber(row[column]);
			});

			if (!requested.has(cityCode) || values.includes(undefined)) {
				continue;
			}

			const squareMeters = values.reduce<number>((total, value) => {
				return total + (value ?? 0);
			}, 0);

			consumptions.set(cityCode, {
				firstYear: firstColumn.year - 1,
				hectares: OfbCeremaLandCoverAdapter.toHectares(squareMeters),
				lastYear: lastColumn.year,
			});
		}

		return consumptions;
	}

	private static toHectares(squareMeters: number) {
		return Math.round(squareMeters / (SQUARE_METERS_PER_HECTARE / 10)) / 10;
	}

	private static toSquareMeters(value: string | undefined) {
		return Math.max(toNumber(value) ?? 0, 0);
	}

	public async findByCityCodes(cityCodes: readonly string[]) {
		const { getText } = this;

		return lookupInBatches({
			batchSize: Math.max(cityCodes.length, 1),
			cityCodes,
			async fetchBatch(batch) {
				const requested = new Set(batch);

				const [landCoverText, consumptionText] = await Promise.all([
					getText(LAND_COVER_URL),
					getText(CONSUMPTION_URL),
				]);

				const consumptions = OfbCeremaLandCoverAdapter.parseConsumptions(
					consumptionText,
					requested,
				);

				const result: (readonly [string, LandCover])[] = [];

				for (const row of iterateCsv(landCoverText, ",")) {
					const cityCode = row.insee_com ?? "";
					const artificialised = OfbCeremaLandCoverAdapter.toSquareMeters(row.s1);
					const agricultural = OfbCeremaLandCoverAdapter.toSquareMeters(row.s2);
					const forests = OfbCeremaLandCoverAdapter.toSquareMeters(row.s3);
					const wetlands = OfbCeremaLandCoverAdapter.toSquareMeters(row.s4);
					const water = OfbCeremaLandCoverAdapter.toSquareMeters(row.s5);

					if (
						requested.has(cityCode) &&
						artificialised + agricultural + forests + wetlands + water > 0
					) {
						const consumption = consumptions.get(cityCode);

						result.push([
							cityCode,
							new LandCover({
								agriculturalHectares:
									OfbCeremaLandCoverAdapter.toHectares(agricultural),
								artificialisedHectares:
									OfbCeremaLandCoverAdapter.toHectares(artificialised),
								...(consumption === undefined ? {} : { consumption }),
								naturalHectares: OfbCeremaLandCoverAdapter.toHectares(
									forests + wetlands,
								),
								waterHectares: OfbCeremaLandCoverAdapter.toHectares(water),
								year: LAND_COVER_YEAR,
							}),
						]);
					}
				}

				return result;
			},
			missingRecords: "reject",
			source: "OFB (Corine Land Cover) et Cerema (consommation d'espaces)",
		});
	}
}
