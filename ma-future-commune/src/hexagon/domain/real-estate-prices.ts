type PriceHistoryPoint = {
	/** Median sale price per square meter of apartments, in euros. */
	readonly apartments: number | undefined;
	/** Median sale price per square meter of houses, in euros. */
	readonly houses: number | undefined;
	readonly year: number;
};

type PropertyMarket = {
	/** Median sale price per square meter, in euros. */
	readonly medianPricePerSquareMeter: number;
	readonly salesCount: number | undefined;
};

export class RealEstatePrices {
	public readonly apartments: PropertyMarket | undefined;

	/** Median price per square meter of each year with a published median, oldest first. */
	public readonly history: readonly PriceHistoryPoint[];

	public readonly houses: PropertyMarket | undefined;

	public readonly year: number;

	public constructor(
		properties: Pick<RealEstatePrices, "apartments" | "history" | "houses" | "year">,
	) {
		this.apartments = properties.apartments;
		this.history = properties.history;
		this.houses = properties.houses;
		this.year = properties.year;
	}
}
