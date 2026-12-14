/** A sale of building land recorded in the land registry transfers (DVF). */
type LandSale = {
	/** Plot area, in square meters. */
	readonly area: number;
	/** Sale price, in euros. */
	readonly price: number;
};

/*
 * Plots outside this range are rarely bought to build one house: tiny remainders of a division,
 * or large plots bought by developers or farmers. They would skew the medians.
 */
const MIN_PLOT_AREA = 150;
const MAX_PLOT_AREA = 3000;
// A median of one or two sales says more about these plots than about the commune.
const MIN_SALES_COUNT = 3;

export class LandSales {
	public readonly fromYear: number;

	public readonly sales: readonly LandSale[];

	public readonly toYear: number;

	public constructor(properties: Pick<LandSales, "fromYear" | "sales" | "toYear">) {
		this.fromYear = properties.fromYear;
		this.sales = properties.sales;
		this.toYear = properties.toYear;
	}

	private static getMedian(values: readonly number[]) {
		const sorted = values.toSorted((left, right) => {
			return left - right;
		});

		const middle = Math.floor(sorted.length / 2);

		if (sorted.length === 0) {
			return undefined;
		}

		return sorted.length % 2 === 1
			? sorted[middle]
			: ((sorted[middle - 1] ?? 0) + (sorted[middle] ?? 0)) / 2;
	}

	/**
	 * Medians of the building-land sales of plots suited to a single house.
	 *
	 * @returns The medians, or `undefined` with too few suited sales.
	 */
	public summarize() {
		const sales = this.sales.filter((sale) => {
			return sale.area >= MIN_PLOT_AREA && sale.area <= MAX_PLOT_AREA && sale.price > 0;
		});

		if (sales.length < MIN_SALES_COUNT) {
			return undefined;
		}

		const medianPricePerSquareMeter = LandSales.getMedian(
			sales.map((sale) => {
				return sale.price / sale.area;
			}),
		);

		const medianPlotArea = LandSales.getMedian(
			sales.map((sale) => {
				return sale.area;
			}),
		);

		if (medianPricePerSquareMeter === undefined || medianPlotArea === undefined) {
			return undefined;
		}

		return {
			fromYear: this.fromYear,
			medianPlotArea: Math.round(medianPlotArea),
			medianPricePerSquareMeter: Math.round(medianPricePerSquareMeter),
			salesCount: sales.length,
			toYear: this.toYear,
		};
	}
}
