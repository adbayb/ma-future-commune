import type { LocalTaxRatesPort } from "../../hexagon";
import { LocalTaxRates } from "../../hexagon/domain/local-tax-rates";
import type { GetJson } from "../http";
import {
	lookupInBatches,
	toArray,
	toNumber,
	toOdsqlList,
	toOdsqlString,
	toRecord,
	toText,
} from "../http";

const RECORDS_URL =
	"https://data.economie.gouv.fr/api/explore/v2.1/catalog/datasets/fiscalite-locale-des-particuliers/records";

const BATCH_SIZE = 50;

/**
 * Voted rates from the Recensement des éléments d'imposition à la fiscalité directe locale (REI),
 * published by the DGFiP on data.economie.gouv.fr, for the latest fiscal year available.
 */
export class DataEconomieGouvLocalTaxRatesAdapter implements LocalTaxRatesPort {
	private readonly getJson: GetJson;

	public constructor(getJson: GetJson) {
		this.getJson = getJson;
	}

	private static async fetchRates(getJson: GetJson, cityCodes: readonly string[], year: string) {
		const where = `insee_com IN (${toOdsqlList(cityCodes)}) AND exercice=${toOdsqlString(year)}`;

		const response = toRecord(
			await getJson(
				`${RECORDS_URL}?${new URLSearchParams({
					limit: "100",
					select: "insee_com,exercice,e12vote,e32vote,taux_global_tfb,taux_global_tfnb,taux_global_th,taux_plein_teom",
					where,
				}).toString()}`,
			),
		);

		return toArray(response.results).flatMap((result): [string, LocalTaxRates][] => {
			const record = toRecord(result);
			const cityCode = toText(record.insee_com);

			if (cityCode === undefined) {
				return [];
			}

			return [
				[
					cityCode,
					new LocalTaxRates({
						developedLand: toNumber(record.taux_global_tfb),
						// REI codes: `e12vote` is the commune's voted TFPB rate, `e32vote` the EPCI's.
						developedLandCity: toNumber(record.e12vote),
						developedLandIntercommunality: toNumber(record.e32vote),
						secondaryHousing: toNumber(record.taux_global_th),
						undevelopedLand: toNumber(record.taux_global_tfnb),
						wasteCollection: DataEconomieGouvLocalTaxRatesAdapter.toPositiveNumber(
							record.taux_plein_teom,
						),
						year: Number(year),
					}),
				],
			];
		});
	}

	/**
	 * A zero rate means the tax is not levied, e.g. a waste collection fee (REOM) applies instead.
	 *
	 * @param value - The raw rate.
	 * @returns The rate, or `undefined` when missing or not levied.
	 */
	private static toPositiveNumber(value: unknown) {
		const number = toNumber(value);

		return number !== undefined && number > 0 ? number : undefined;
	}

	public async findByCityCodes(cityCodes: readonly string[]) {
		const year = await this.findLatestYear();
		const { getJson } = this;

		return lookupInBatches({
			batchSize: BATCH_SIZE,
			cityCodes,
			async fetchBatch(batch) {
				return DataEconomieGouvLocalTaxRatesAdapter.fetchRates(getJson, batch, year);
			},
			source: "data.economie.gouv.fr",
		});
	}

	private async findLatestYear() {
		try {
			const response = toRecord(
				await this.getJson(
					`${RECORDS_URL}?${new URLSearchParams({
						group_by: "exercice",
						limit: "1",
						order_by: "exercice DESC",
						select: "exercice",
					}).toString()}`,
				),
			);

			const year = toRecord(toArray(response.results)[0]).exercice;
			const value = typeof year === "number" ? String(year) : toText(year);

			if (value === undefined) {
				throw new Error("Latest fiscal year not found");
			}

			return value;
		} catch (error) {
			throw new Error("[data.economie.gouv.fr] Latest fiscal year unavailable", {
				cause: error,
			});
		}
	}
}
