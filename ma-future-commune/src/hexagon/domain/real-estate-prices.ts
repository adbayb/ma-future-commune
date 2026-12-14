export type RealEstatePrices = {
	readonly apartments: PropertyMarket | undefined;
	/** Median price per square meter of each year with a published median, oldest first. */
	readonly history: readonly PriceHistoryPoint[];
	readonly houses: PropertyMarket | undefined;
	readonly year: number;
};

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
