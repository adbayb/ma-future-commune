import { toPercentage } from "./to-percentage";

/** Highest diploma of the population aged 15 or more out of school, as head counts. */
export class EducationStatistics {
	/** General, technological, or vocational baccalauréat. */
	public readonly baccalaureate: number;

	/** Bac+2 or more. */
	public readonly higherEducation: number;

	/** No diploma or a primary school certificate (CEP). */
	public readonly noDiploma: number;

	/** BEPC, brevet, CAP, or BEP. */
	public readonly secondary: number;

	public readonly year: number;

	public constructor(
		properties: Pick<
			EducationStatistics,
			"baccalaureate" | "higherEducation" | "noDiploma" | "secondary" | "year"
		>,
	) {
		this.baccalaureate = properties.baccalaureate;
		this.higherEducation = properties.higherEducation;
		this.noDiploma = properties.noDiploma;
		this.secondary = properties.secondary;
		this.year = properties.year;
	}

	/**
	 * @returns The share of each diploma level in the population, or `undefined` without head
	 *   counts.
	 */
	public getShares() {
		const total = this.noDiploma + this.secondary + this.baccalaureate + this.higherEducation;

		if (total <= 0) {
			return undefined;
		}

		return {
			baccalaureate: toPercentage(this.baccalaureate, total) ?? 0,
			higherEducation: toPercentage(this.higherEducation, total) ?? 0,
			noDiploma: toPercentage(this.noDiploma, total) ?? 0,
			secondary: toPercentage(this.secondary, total) ?? 0,
		};
	}
}
