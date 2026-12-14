import type { DevelopmentTaxPort } from "../../hexagon";
import { DevelopmentTax } from "../../hexagon/domain/development-tax";
import type { GetJson } from "../http";
import { lookupInBatches, toArray, toNumber, toOdsqlString, toRecord, toText } from "../http";

const API_URL =
	"https://data.economie.gouv.fr/api/explore/v2.1/catalog/datasets/delta_deliberation_tam_17_01_23/records";

type Deliberation = { cityCode: string; date: string; rate: number };

/**
 * Deliberations of the taxe d'aménagement (DGFiP): a row without parcel sets the communal rate,
 * rows with parcels set the rates of specific sectors.
 */
export class DataEconomieGouvDevelopmentTaxAdapter implements DevelopmentTaxPort {
	private readonly getJson: GetJson;

	private readonly today: string;

	/**
	 * @param getJson - The data.economie.gouv.fr HTTP client.
	 * @param today - ISO date: deliberations taking effect later are ignored.
	 */
	public constructor(getJson: GetJson, today: string) {
		this.getJson = getJson;
		this.today = today;
	}

	/**
	 * The deliberation taking effect last supersedes the previous ones.
	 *
	 * @param deliberations - The deliberations of a batch of communes.
	 * @param cityCode - The commune.
	 * @returns The date and highest rate of its latest deliberation, if any.
	 */
	private static getLatest(deliberations: readonly Deliberation[], cityCode: string) {
		const own = deliberations.filter((deliberation) => {
			return deliberation.cityCode === cityCode;
		});

		const date = own
			.map((deliberation) => {
				return deliberation.date;
			})
			.toSorted()
			.at(-1);

		if (date === undefined) {
			return undefined;
		}

		const rates = own
			.filter((deliberation) => {
				return deliberation.date === date;
			})
			.map((deliberation) => {
				return deliberation.rate;
			});

		return { date, maxRate: Math.max(...rates) };
	}

	/**
	 * The dataset splits INSEE codes into department and commune numbers, e.g. `78` and `490`.
	 *
	 * @param cityCode - The INSEE code.
	 * @returns Its department and commune parts.
	 */
	private static splitCityCode(cityCode: string) {
		const departmentLength = cityCode.startsWith("97") ? 3 : 2;

		return {
			commune: cityCode.slice(departmentLength),
			department: cityCode.slice(0, departmentLength),
		};
	}

	public async findByCityCodes(cityCodes: readonly string[]) {
		const { getJson, today } = this;

		const fetchDeliberations = async (batch: readonly string[], parcelFilter: string) => {
			const communes = batch
				.map((cityCode) => {
					const { commune, department } =
						DataEconomieGouvDevelopmentTaxAdapter.splitCityCode(cityCode);

					return `(departement=${toOdsqlString(department)} AND commune=${toOdsqlString(commune)})`;
				})
				.join(" OR ");

			const parameters = new URLSearchParams({
				group_by: "departement,commune,date_effet,taux",
				limit: "100",
				where: `zone_application="Communale" AND date_fin IS NULL AND date_effet <= date'${today}' AND ${parcelFilter} AND (${communes})`,
			});

			const response = toRecord(await getJson(`${API_URL}?${parameters.toString()}`));

			return toArray(response.results).flatMap((item): Deliberation[] => {
				const record = toRecord(item);
				const department = toText(record.departement);
				const commune = toText(record.commune);
				const date = toText(record.date_effet)?.slice(0, 10);
				const rate = toNumber(record.taux);

				return department === undefined ||
					commune === undefined ||
					date === undefined ||
					rate === undefined
					? []
					: [{ cityCode: `${department}${commune}`, date, rate }];
			});
		};

		return lookupInBatches({
			batchSize: 10,
			cityCodes,
			async fetchBatch(batch) {
				const [baseDeliberations, sectorDeliberations] = await Promise.all([
					fetchDeliberations(batch, "parcelle IS NULL"),
					fetchDeliberations(batch, "parcelle IS NOT NULL"),
				]);

				return batch.flatMap((cityCode) => {
					const base = DataEconomieGouvDevelopmentTaxAdapter.getLatest(
						baseDeliberations,
						cityCode,
					);

					const sectors = DataEconomieGouvDevelopmentTaxAdapter.getLatest(
						sectorDeliberations,
						cityCode,
					);

					const date = base?.date ?? sectors?.date;

					if (date === undefined) {
						return [];
					}

					const tax = new DevelopmentTax({
						baseRate: base?.maxRate,
						maxSectorRate: sectors?.maxRate,
						year: Number(date.slice(0, 4)),
					});

					return [[cityCode, tax] as const];
				});
			},
			source: "DGFiP (taxe d'aménagement)",
		});
	}
}
