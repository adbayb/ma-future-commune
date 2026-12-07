import type { GetJson } from "../http";
import { HttpError, toNumber, toRecord, toText } from "../http";

const MELODI_URL = "https://api.insee.fr/melodi/data/";
const MAX_PAGES = 50;

export type MelodiLatestValues = {
	valuesByKey: ReadonlyMap<string, number>;
	year: number;
};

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

/** Resolves the observations of a dataset for the requested communes, from the API or bulk files. */
export type MelodiSource = (query: MelodiQuery) => Promise<MelodiObservation[]>;

/**
 * Query the paginated INSEE Melodi API: suited to a few communes, rate-limited nationally.
 *
 * @param getJson - The INSEE Melodi HTTP client.
 * @returns A source querying the API.
 */
export const createMelodiApiSource = (getJson: GetJson): MelodiSource => {
	return async (query) => {
		return fetchMelodiObservations(getJson, query);
	};
};

// GEO looks like `2025-COM-44109`: the prefix is the geography vintage.
const CITY_GEO_PATTERN = /COM-(?<code>\w+)$/u;
const MISSING_CITY_PATTERN = /^Aucun territoire trouvé pour COM-(?<code>[0-9A-Z]{5})-\d{4}\s*$/u;

/**
 * Query the INSEE Melodi API (no key required) and keep, per commune, the values of the latest
 * period. Unfiltered dimensions can yield several series: the most aggregated one (most `_T` total
 * modalities) wins.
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

/**
 * Query the INSEE Melodi API and keep every period, e.g. to build a time series. Communes
 * explicitly rejected as unknown are logged and omitted; other failures reject the query.
 *
 * @param getJson - The INSEE Melodi HTTP client.
 * @param query - The dataset, communes, and dimension filters to query.
 * @returns The observations with a value, across all pages.
 */
export const fetchMelodiObservations = async (getJson: GetJson, query: MelodiQuery) => {
	let { cityCodes } = query;

	while (cityCodes.length > 0) {
		try {
			return await fetchMelodiPages(getJson, { ...query, cityCodes });
		} catch (error) {
			const missingCityCode =
				error instanceof HttpError && error.status === 400 && error.body !== undefined
					? MISSING_CITY_PATTERN.exec(error.body)?.groups?.code
					: undefined;

			if (missingCityCode === undefined || !cityCodes.includes(missingCityCode)) {
				throw error;
			}

			console.warn(`INSEE Melodi (${query.dataset}): commune ${missingCityCode} unavailable`);

			cityCodes = cityCodes.filter((cityCode) => {
				return cityCode !== missingCityCode;
			});
		}
	}

	return [];
};

const fetchMelodiPages = async (getJson: GetJson, query: MelodiQuery) => {
	const parameters = new URLSearchParams();

	for (const cityCode of query.cityCodes) {
		parameters.append("GEO", `COM-${cityCode}`);
	}

	for (const [dimension, values] of Object.entries(query.filters)) {
		for (const value of values) {
			parameters.append(dimension, value);
		}
	}

	const observations: MelodiObservation[] = [];
	let url: string | undefined = `${MELODI_URL}${query.dataset}?${parameters.toString()}`;

	for (let page = 0; url !== undefined && page < MAX_PAGES; page += 1) {
		const response = toRecord(await getJson(url));

		if (!Array.isArray(response.observations)) {
			throw new TypeError(`INSEE Melodi: invalid observations for ${query.dataset}`);
		}

		for (const item of response.observations) {
			const observation = toObservation(toRecord(item), query.keyDimension);

			if (observation !== undefined) {
				observations.push(observation);
			}
		}

		const paging = toRecord(response.paging);
		const next = toText(paging.next);

		url =
			next === undefined || paging.isLast === true
				? undefined
				: new URL(next, MELODI_URL).toString();
	}

	if (url !== undefined) {
		throw new Error(`INSEE Melodi: pagination exceeds ${MAX_PAGES} pages for ${query.dataset}`);
	}

	return observations;
};

const toObservation = (
	item: Record<string, unknown>,
	keyDimension: string,
): MelodiObservation | undefined => {
	const dimensions = toRecord(item.dimensions);
	const cityCode = CITY_GEO_PATTERN.exec(toText(dimensions.GEO) ?? "")?.groups?.code;
	const year = toNumber(toText(dimensions.TIME_PERIOD)?.slice(0, 4));
	const key = toText(dimensions[keyDimension]);
	// Small communes may hide values behind statistical secrecy (null).
	const value = toNumber(toRecord(toRecord(item.measures).OBS_VALUE_NIVEAU).value);

	if (cityCode === undefined || year === undefined || key === undefined || value === undefined) {
		return undefined;
	}

	return { key, cityCode, dimensions, value, year };
};

export const countTotals = (observation: MelodiObservation) => {
	return Object.values(observation.dimensions).filter((value) => {
		return value === "_T";
	}).length;
};
