import { toPercentage } from "./to-percentage";

export class BroadbandCoverage {
	/** ISO date (`YYYY-MM-DD`) of the observation. */
	public readonly date: string;

	public readonly fibreEligiblePremises: number;

	/** Homes and business premises. */
	public readonly premises: number;

	public constructor(
		properties: Pick<BroadbandCoverage, "date" | "fibreEligiblePremises" | "premises">,
	) {
		this.date = properties.date;
		this.fibreEligiblePremises = properties.fibreEligiblePremises;
		this.premises = properties.premises;
	}

	/**
	 * @returns The percentage of premises eligible to fibre (FTTH), or `undefined` without
	 *   premises.
	 */
	public getFibreCoverageShare() {
		return toPercentage(this.fibreEligiblePremises, this.premises);
	}
}
