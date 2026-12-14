type BuildingPermitsYear = {
	/**
	 * Dwellings authorised in the year within collective buildings (the rest: houses and
	 * residences).
	 */
	readonly authorisedCollectiveDwellings: number;
	/** Dwellings authorised in the year, all types. */
	readonly authorisedDwellings: number;
	/** Dwellings whose construction started in the year. */
	readonly startedDwellings: number;
	/** Calendar year. */
	readonly year: number;
};

export class BuildingPermits {
	/** Full calendar years, oldest first, taken from administrative dates (Sitadel) and indicative. */
	public readonly years: readonly BuildingPermitsYear[];

	public constructor(properties: Pick<BuildingPermits, "years">) {
		this.years = properties.years;
	}

	/**
	 * @param baseCount - The number of existing dwellings (or residents) the rate is relative to.
	 * @returns The yearly average of dwellings authorised per 1,000 `baseCount`, rounded to one
	 *   decimal, or `undefined` without data or base.
	 */
	public getAuthorisedDwellingsPerThousand(baseCount: number) {
		const average = this.getAverageAuthorisedDwellings();

		if (average === undefined || baseCount <= 0) {
			return undefined;
		}

		return Math.round((average / baseCount) * 10_000) / 10;
	}

	/** @returns The average number of dwellings authorised per year, or `undefined` without data. */
	public getAverageAuthorisedDwellings() {
		if (this.years.length === 0) {
			return undefined;
		}

		const total = this.years.reduce((sum, { authorisedDwellings }) => {
			return sum + authorisedDwellings;
		}, 0);

		return total / this.years.length;
	}
}
