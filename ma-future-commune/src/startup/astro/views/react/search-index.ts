import type { ListCitiesPort } from "../../../../hexagon";
import { getCityHref } from "./format";
import { getCityOptionLabel } from "./home-page";

/** Compact `[label, slug]` rows, largest communes first: served as `search-index.json`. */
export type SearchIndex = readonly (readonly [label: string, slug: string])[];

type CitySummaryOutput = Awaited<ReturnType<ListCitiesPort["listCities"]>>[number];

type SearchOption = { label: string; value: string };

/**
 * Build the search index: the largest communes come first, ties stay in the given (name) order.
 *
 * @param cities - Covered communes.
 * @returns The compact rows, kept small because every visitor downloads them.
 */
export const toSearchIndex = (cities: readonly CitySummaryOutput[]): SearchIndex => {
	return cities
		.toSorted((left, right) => {
			return right.population - left.population;
		})
		.map((city) => {
			return [getCityOptionLabel(city), city.slug] as const;
		});
};

/**
 * Turn index rows into combobox options pointing to the commune pages.
 *
 * @param index - Rows of the search index.
 * @param baseUrl - Site base URL.
 * @returns Options whose value is the commune page URL.
 */
export const toSearchOptions = (index: SearchIndex, baseUrl: string): SearchOption[] => {
	return index.map(([label, slug]) => {
		return { label, value: getCityHref(baseUrl, slug) };
	});
};
