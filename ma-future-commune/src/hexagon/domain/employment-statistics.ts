import { toPercentage } from "./to-percentage";

/** Labour force aged 15 to 64, as head counts (census definition). */
export class EmploymentStatistics {
	public readonly activePopulation: number;

	public readonly unemployedPopulation: number;

	public readonly year: number;

	public constructor(
		properties: Pick<
			EmploymentStatistics,
			"activePopulation" | "unemployedPopulation" | "year"
		>,
	) {
		this.activePopulation = properties.activePopulation;
		this.unemployedPopulation = properties.unemployedPopulation;
		this.year = properties.year;
	}

	public getUnemploymentRate() {
		return toPercentage(this.unemployedPopulation, this.activePopulation);
	}
}
