type RecordedOffence = {
	readonly label: string;
	/** `undefined` when the figure is not published to protect small counts. */
	readonly count: number | undefined;
	/** Per 1,000 inhabitants, or per 1,000 dwellings for burglaries. */
	readonly ratePerThousand: number | undefined;
};

/** Offences recorded by the police and the gendarmerie (SSMSI), per category. */
export class CrimeStatistics {
	public readonly offences: readonly RecordedOffence[];

	public readonly year: number;

	public constructor(properties: Pick<CrimeStatistics, "offences" | "year">) {
		this.offences = properties.offences;
		this.year = properties.year;
	}
}
