export type BuildingPermits = {
	/** Full calendar years, oldest first, taken from administrative dates (Sitadel) and indicative. */
	readonly years: readonly BuildingPermitsYear[];
};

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

/**
 * @param permits - The building permits of a commune.
 * @returns The average number of dwellings authorised per year, or `undefined` without data.
 */
export const getAverageAuthorisedDwellings = (permits: BuildingPermits) => {
	if (permits.years.length === 0) {
		return undefined;
	}

	const total = permits.years.reduce((sum, { authorisedDwellings }) => {
		return sum + authorisedDwellings;
	}, 0);

	return total / permits.years.length;
};

/**
 * @param permits - The building permits of a commune.
 * @param baseCount - The number of existing dwellings (or residents) the rate is relative to.
 * @returns The yearly average of dwellings authorised per 1,000 `baseCount`, rounded to one
 *   decimal, or `undefined` without data or base.
 */
export const getAuthorisedDwellingsPerThousand = (permits: BuildingPermits, baseCount: number) => {
	const average = getAverageAuthorisedDwellings(permits);

	if (average === undefined || baseCount <= 0) {
		return undefined;
	}

	return Math.round((average / baseCount) * 10_000) / 10;
};
