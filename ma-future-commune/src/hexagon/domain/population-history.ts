const TREND_SPAN_YEARS = 10;

export class PopulationHistory {
	/** Municipal population per census year, in any order. */
	public readonly populationByYear: ReadonlyMap<number, number>;

	public constructor(properties: Pick<PopulationHistory, "populationByYear">) {
		this.populationByYear = properties.populationByYear;
	}

	private static roundToTenth(value: number) {
		return Math.round(value * 10) / 10;
	}

	/**
	 * Compares the latest population with the one about ten years earlier (the census series has
	 * gaps before 2006).
	 *
	 * @returns The change and its compound annual rate, in percent, or `undefined` without two
	 *   points.
	 */
	public getTrend() {
		const years = [...this.populationByYear.keys()].toSorted((left, right) => {
			return left - right;
		});

		const toYear = years.at(-1);

		const fromYear = years.findLast((year) => {
			return toYear !== undefined && year <= toYear - TREND_SPAN_YEARS;
		});

		const toPopulation = toYear === undefined ? undefined : this.populationByYear.get(toYear);

		const fromPopulation =
			fromYear === undefined ? undefined : this.populationByYear.get(fromYear);

		if (
			toYear === undefined ||
			fromYear === undefined ||
			toPopulation === undefined ||
			fromPopulation === undefined ||
			fromPopulation <= 0
		) {
			return undefined;
		}

		const ratio = toPopulation / fromPopulation;

		return {
			annualChangeRate: PopulationHistory.roundToTenth(
				(ratio ** (1 / (toYear - fromYear)) - 1) * 100,
			),
			changeRate: PopulationHistory.roundToTenth((ratio - 1) * 100),
			fromPopulation,
			fromYear,
			toPopulation,
			toYear,
		};
	}
}
