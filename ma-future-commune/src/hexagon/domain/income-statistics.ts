export class IncomeStatistics {
	/** Median disposable income per consumption unit (niveau de vie médian), in euros per year. */
	public readonly medianLivingStandard: number | undefined;

	/** Share of people below 60% of the national median living standard, in percent. */
	public readonly povertyRate: number | undefined;

	public readonly year: number;

	public constructor(
		properties: Pick<IncomeStatistics, "medianLivingStandard" | "povertyRate" | "year">,
	) {
		this.medianLivingStandard = properties.medianLivingStandard;
		this.povertyRate = properties.povertyRate;
		this.year = properties.year;
	}
}
