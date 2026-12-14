import type { RealEstatePrices } from "./real-estate-prices";

type RentHistoryPoint = {
	/** Predicted monthly asking rent per square meter of apartments, in euros. */
	readonly apartments: number | undefined;
	/** Predicted monthly asking rent per square meter of houses, in euros. */
	readonly houses: number | undefined;
	readonly year: number;
};

type RentMarket = {
	/**
	 * `true` when the rent is extrapolated from the surrounding communes rather than modelled on
	 * the commune's own listings.
	 */
	readonly isEstimated: boolean;
	/** Listings observed in the commune. */
	readonly listingCount: number;
	/** Predicted monthly asking rent per square meter, charges included, in euros. */
	readonly rentPerSquareMeter: number;
};

const MONTHS_PER_YEAR = 12;

/** Asking rents of listings, predicted per commune by the national rent map. */
export class Rents {
	public readonly apartments: RentMarket | undefined;

	/** Predicted rent per square meter of each published year, oldest first. */
	public readonly history: readonly RentHistoryPoint[];

	public readonly houses: RentMarket | undefined;

	public readonly year: number;

	public constructor(properties: Pick<Rents, "apartments" | "history" | "houses" | "year">) {
		this.apartments = properties.apartments;
		this.history = properties.history;
		this.houses = properties.houses;
		this.year = properties.year;
	}

	/**
	 * Gross yield of each market is its yearly rent over its median sale price. Markets are
	 * averaged with their number of sales, like the price, so that the dominant market drives the
	 * figure.
	 *
	 * @param prices - Sale prices of the commune.
	 * @returns The gross yield in percent, when at least one market has both a rent and a price.
	 */
	public getGrossYield(prices: RealEstatePrices) {
		const markets = [
			{ price: prices.apartments, rent: this.apartments },
			{ price: prices.houses, rent: this.houses },
		].flatMap(({ price, rent }) => {
			return price === undefined || rent === undefined || price.medianPricePerSquareMeter <= 0
				? []
				: [
						{
							weight: Math.max(price.salesCount ?? 1, 1),
							yield:
								((rent.rentPerSquareMeter * MONTHS_PER_YEAR) /
									price.medianPricePerSquareMeter) *
								100,
						},
					];
		});

		const totalWeight = markets.reduce((total, { weight }) => {
			return total + weight;
		}, 0);

		return markets.length === 0
			? undefined
			: markets.reduce((total, market) => {
					return total + (market.yield * market.weight) / totalWeight;
				}, 0);
	}
}
