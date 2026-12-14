import { MunicipalFinances } from "../../hexagon/domain/municipal-finances";
import type { MunicipalFinancesPort } from "../../hexagon/ports/driven/municipal-finances-port";
import type { GetJson, GetText } from "../http";
import { lookupInBatches, parseCsv, toArray, toNumber, toRecord, toText } from "../http";

const API_URL = "https://data.economie.gouv.fr/api/explore/v2.1/catalog/datasets";
// One dataset per year (or per couple of years), e.g. `comptes-individuels-des-communes-fichier-global-2025`.
const DATASET_ID_PATTERN = /^comptes-individuels-des-communes-fichier-global-(?:\d{4}-)?(\d{4})$/u;
const BYTE_ORDER_MARK = /^\uFEFF/u;

// DGFiP department codes of the overseas departments, mapped to INSEE ones.
const OVERSEAS_DEPARTMENTS: Readonly<Record<string, string>> = {
	"101": "971",
	"102": "972",
	"103": "973",
	"104": "974",
	"106": "976",
};

/**
 * Accounts of the communes (DGFiP, data.economie.gouv.fr), latest year, from a single national
 * export. Per-resident columns are prefixed with `f` (`fprod`), the unprefixed ones are in
 * thousands of euros. The dataset is keyed by department and commune number, not by INSEE code;
 * Paris, Lyon and Marseille are published as a whole (75056, 69123, 13055), without arrondissement.
 * Communes without inhabitants have no per-resident amount and are omitted.
 */
export class DataEconomieGouvMunicipalFinancesAdapter implements MunicipalFinancesPort {
	private readonly getJson: GetJson;

	private readonly getText: GetText;

	public constructor(getJson: GetJson, getText: GetText) {
		this.getJson = getJson;
		this.getText = getText;
	}

	/**
	 * @param department - The 3-character DGFiP department code (`001`, `02A`, `104`).
	 * @param commune - The 3-digit commune number (`055`); overseas ones repeat the department
	 *   digit (`411`).
	 * @returns The INSEE commune code.
	 */
	private static toCityCode(department: string, commune: string) {
		const overseasDepartment = OVERSEAS_DEPARTMENTS[department];

		return overseasDepartment === undefined
			? `${department.slice(1)}${commune}`
			: `${overseasDepartment}${commune.slice(1)}`;
	}

	private static toFinances(
		row: Record<string, string>,
		year: number,
	): MunicipalFinances | undefined {
		const population = toNumber(row.pop1);
		const annuityPerResident = toNumber(row.fannu);
		const debtPerResident = toNumber(row.fdette);
		const grossSavingsPerResident = toNumber(row.fcaf);
		const investmentPerResident = toNumber(row.fequip);
		const operatingExpensePerResident = toNumber(row.fcharge);
		const operatingIncomePerResident = toNumber(row.fprod);

		if (
			population === undefined ||
			annuityPerResident === undefined ||
			debtPerResident === undefined ||
			grossSavingsPerResident === undefined ||
			investmentPerResident === undefined ||
			operatingExpensePerResident === undefined ||
			operatingIncomePerResident === undefined
		) {
			return undefined;
		}

		return new MunicipalFinances({
			annuityPerResident,
			debtPerResident,
			grossSavingsPerResident,
			investmentPerResident,
			operatingExpensePerResident,
			operatingIncomePerResident,
			population,
			year,
		});
	}

	public async findByCityCodes(cityCodes: readonly string[]) {
		const { getText } = this;
		const { datasetId, year } = await this.findLatestDataset();

		return lookupInBatches({
			batchSize: Math.max(cityCodes.length, 1),
			cityCodes,
			async fetchBatch(batch) {
				const requested = new Set(batch);

				const url = `${API_URL}/${datasetId}/exports/csv?${new URLSearchParams({
					delimiter: ";",
					select: "an,dep,icom,pop1,fprod,fcharge,fcaf,fdette,fannu,fequip",
					where: `an="${year}"`,
				}).toString()}`;

				// The export starts with a byte order mark.
				const text = await getText(url);
				const rows = parseCsv(text.replace(BYTE_ORDER_MARK, ""), ";");

				return rows.flatMap((row) => {
					const cityCode = DataEconomieGouvMunicipalFinancesAdapter.toCityCode(
						row.dep ?? "",
						row.icom ?? "",
					);

					const finances = DataEconomieGouvMunicipalFinancesAdapter.toFinances(row, year);

					return finances !== undefined && requested.has(cityCode)
						? [[cityCode, finances] as const]
						: [];
				});
			},
			missingRecords: "reject",
			source: "data.economie.gouv.fr (comptes des communes)",
		});
	}

	private async findLatestDataset() {
		try {
			const response = toRecord(
				await this.getJson(
					`${API_URL}?${new URLSearchParams({
						limit: "100",
						select: "dataset_id",
						where: 'search("comptes individuels des communes fichier global")',
					}).toString()}`,
				),
			);

			const candidates = toArray(response.results).flatMap((result) => {
				const datasetId = toText(toRecord(result).dataset_id) ?? "";
				const year = Number(DATASET_ID_PATTERN.exec(datasetId)?.[1]);

				return Number.isInteger(year) ? [{ datasetId, year }] : [];
			});

			const [latest] = candidates.toSorted((first, second) => {
				return second.year - first.year;
			});

			if (latest === undefined) {
				throw new Error("No yearly dataset found");
			}

			return latest;
		} catch (error) {
			throw new Error("[data.economie.gouv.fr] Latest municipal accounts unavailable", {
				cause: error,
			});
		}
	}
}
