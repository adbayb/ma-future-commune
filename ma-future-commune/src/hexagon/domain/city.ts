/** A French commune, identified by its INSEE code (code officiel géographique). */
export type City = {
	readonly name: string;
	readonly areaKm2: number | undefined;
	/** Geographic center of the commune (WGS 84), used to open maps on it. */
	readonly center: undefined | { readonly latitude: number; readonly longitude: number };
	readonly code: string;
	readonly department: Territory;
	readonly intercommunality: Territory | undefined;
	readonly population: number;
	readonly postalCodes: readonly string[];
	readonly region: Territory | undefined;
};

type Territory = {
	readonly name: string;
	readonly code: string;
};

/**
 * The INSEE code suffix keeps slugs unique across homonym communes (e.g. two Saint-Denis).
 *
 * @param city - The commune.
 * @returns The URL-safe slug, e.g. `nantes-44109`.
 */
export const getCitySlug = (city: Pick<City, "code" | "name">) => {
	return `${toKebabCase(city.name)}-${city.code.toLowerCase()}`;
};

/**
 * Identity of a commune, enough to list it and link to its page.
 *
 * @param city - The commune.
 * @returns Its name, codes, department, population, and slug.
 */
export const summarizeCity = (city: City) => {
	return {
		name: city.name,
		code: city.code,
		department: city.department,
		population: city.population,
		postalCodes: city.postalCodes,
		slug: getCitySlug(city),
	};
};

export const getPopulationDensity = (city: Pick<City, "areaKm2" | "population">) => {
	if (city.areaKm2 === undefined || city.areaKm2 <= 0) {
		return undefined;
	}

	return Math.round(city.population / city.areaKm2);
};

export const compareCitiesByName = (left: Pick<City, "name">, right: Pick<City, "name">) => {
	return left.name.localeCompare(right.name, "fr");
};

const toKebabCase = (value: string) => {
	return value
		.toLowerCase()
		.replaceAll("œ", "oe")
		.replaceAll("æ", "ae")
		.normalize("NFD")
		.replaceAll(/[\u0300-\u036F]/gu, "")
		.replaceAll(/[^a-z0-9]+/gu, "-")
		.replaceAll(/^-|-$/gu, "");
};
