import type { RealEstatePricesPort } from "../../hexagon";
import { RealEstatePrices } from "../../hexagon";
import type { GetJson } from "../http";
import { lookupInBatches, toArray, toNumber, toRecord } from "../http";

type PropertyMarket = NonNullable<RealEstatePrices["houses"]>;

type YearlyPrices = Omit<RealEstatePrices, "history">;

const PRICES_URL = "https://apidf-preprod.cerema.fr/indicateurs/dv3f/prix/annuel/";

/**
 * Yearly sale price indicators from DV3F (Cerema, built on the DGFiP DVF open data). Alsace,
 * Moselle, and Mayotte are not covered, and medians are masked when sales are too few.
 */
export class CeremaDv3fRealEstatePricesAdapter implements RealEstatePricesPort {
	private readonly getJson: GetJson;

	public constructor(getJson: GetJson) {
		this.getJson = getJson;
	}

	private static toPropertyMarket(
		median: unknown,
		salesCount: unknown,
	): PropertyMarket | undefined {
		const medianPricePerSquareMeter = toNumber(median);

		return medianPricePerSquareMeter === undefined
			? undefined
			: {
					medianPricePerSquareMeter: Math.round(medianPricePerSquareMeter),
					salesCount: toNumber(salesCount),
				};
	}

	/**
	 * `cod111` covers houses and `cod121` apartments in the DV3F property typology.
	 *
	 * @param result - One yearly DV3F indicator row.
	 * @returns The prices, or `undefined` when the row has no usable median.
	 */
	private static toYearlyPrices(result: Record<string, unknown>): undefined | YearlyPrices {
		const year = toNumber(result.annee);

		const houses = CeremaDv3fRealEstatePricesAdapter.toPropertyMarket(
			result.pxm2_median_cod111,
			result.nbtrans_cod111,
		);

		const apartments = CeremaDv3fRealEstatePricesAdapter.toPropertyMarket(
			result.pxm2_median_cod121,
			result.nbtrans_cod121,
		);

		if (year === undefined || (houses === undefined && apartments === undefined)) {
			return undefined;
		}

		return { apartments, houses, year };
	}

	public async findByCityCodes(cityCodes: readonly string[]) {
		const { getJson } = this;

		return lookupInBatches({
			batchSize: 1,
			cityCodes,
			async fetchBatch([cityCode = ""]) {
				const response = toRecord(
					await getJson(
						`${PRICES_URL}?${new URLSearchParams({ code: cityCode, echelle: "communes" }).toString()}`,
					),
				);

				const yearlyPrices = toArray(response.results)
					.map((result) => {
						return CeremaDv3fRealEstatePricesAdapter.toYearlyPrices(toRecord(result));
					})
					.filter((result) => {
						return result !== undefined;
					})
					.toSorted((left, right) => {
						return left.year - right.year;
					});

				const prices = yearlyPrices.at(-1);

				return prices === undefined
					? []
					: [
							[
								cityCode,
								new RealEstatePrices({
									...prices,
									history: yearlyPrices.map(({ apartments, houses, year }) => {
										return {
											apartments: apartments?.medianPricePerSquareMeter,
											houses: houses?.medianPricePerSquareMeter,
											year,
										};
									}),
								}),
							] as const,
						];
			},
			source: "Cerema DV3F",
		});
	}
}
