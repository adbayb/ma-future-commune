export type MelodiObservation = {
	key: string;
	cityCode: string;
	dimensions: Record<string, unknown>;
	value: number;
	year: number;
};

export type MelodiQuery = {
	cityCodes: readonly string[];
	/** Dataset identifier, e.g. `DS_FILOSOFI_CC`. */
	dataset: string;
	/** Dimension values to keep; repeated values select several modalities. */
	filters: Readonly<Record<string, readonly string[]>>;
	/** Dimension whose modalities are returned as keys, e.g. `EDUC`. */
	keyDimension: string;
};

/** Resolves the observations of a dataset for the requested communes, from bulk files. */
export type MelodiSource = (query: MelodiQuery) => Promise<MelodiObservation[]>;

type MelodiLatestValues = {
	valuesByKey: ReadonlyMap<string, number>;
	year: number;
};

/**
 * Keep, per commune, the values of the latest period. Unfiltered dimensions can yield several
 * series: the most aggregated one (most `_T` total modalities) wins.
 *
 * @param source - The INSEE Melodi source.
 * @param query - The dataset, communes, and dimension filters to query.
 * @returns Per commune code, the values of its latest period.
 */
export const fetchLatestMelodiValues = async (
	source: MelodiSource,
	query: MelodiQuery,
): Promise<[string, MelodiLatestValues][]> => {
	const observations = await source(query);
	const latestYearByCity = new Map<string, number>();

	for (const { cityCode, year } of observations) {
		latestYearByCity.set(cityCode, Math.max(year, latestYearByCity.get(cityCode) ?? year));
	}

	const selected = new Map<string, Map<string, MelodiObservation>>();

	for (const observation of observations) {
		if (observation.year !== latestYearByCity.get(observation.cityCode)) {
			continue;
		}

		const byKey = selected.get(observation.cityCode) ?? new Map<string, MelodiObservation>();
		const current = byKey.get(observation.key);

		if (current === undefined || countTotals(observation) > countTotals(current)) {
			byKey.set(observation.key, observation);
		}

		selected.set(observation.cityCode, byKey);
	}

	return Array.from(selected, ([cityCode, byKey]) => {
		return [
			cityCode,
			{
				valuesByKey: new Map(
					Array.from(byKey, ([key, observation]) => {
						return [key, observation.value];
					}),
				),
				year: latestYearByCity.get(cityCode) ?? 0,
			},
		];
	});
};

export const countTotals = (observation: MelodiObservation) => {
	return Object.values(observation.dimensions).filter((value) => {
		return value === "_T";
	}).length;
};
