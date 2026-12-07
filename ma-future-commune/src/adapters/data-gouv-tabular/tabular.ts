import type { GetJson } from "../http";
import { toArray, toNumber, toRecord, toText } from "../http";

const TABULAR_URL = "https://tabular-api.data.gouv.fr/api/resources";
const MAX_PAGES = 20;

/**
 * Query a CSV resource of data.gouv.fr through its tabular API, following pages.
 *
 * @param getJson - The tabular API HTTP client.
 * @param resourceId - The data.gouv.fr resource identifier.
 * @param filters - Column filters, e.g. `{ "CODGEO__in": "44109,78490" }`.
 * @returns The matching rows.
 */
export const fetchTabularRows = async (
	getJson: GetJson,
	resourceId: string,
	filters: Readonly<Record<string, string>>,
) => {
	const rows: Record<string, unknown>[] = [];
	let url: string | undefined = getTabularUrl(resourceId, filters);

	for (let page = 0; url !== undefined && page < MAX_PAGES; page += 1) {
		const response = toRecord(await getJson(url));

		if (!Array.isArray(response.data)) {
			throw new TypeError(`data.gouv.fr: invalid data for ${resourceId}`);
		}

		if (page === 0) {
			assertPageCount(resourceId, toRecord(response.meta));
		}

		for (const item of response.data) {
			rows.push(toRecord(item));
		}

		url = toText(toRecord(response.links).next);
	}

	if (url !== undefined) {
		throw new Error(`data.gouv.fr: pagination exceeds ${MAX_PAGES} pages for ${resourceId}`);
	}

	return rows;
};

// Fails on the first page rather than after downloading every allowed page.
const assertPageCount = (resourceId: string, meta: Record<string, unknown>) => {
	const total = toNumber(meta.total);
	const pageSize = toNumber(meta.page_size);

	if (
		total !== undefined &&
		pageSize !== undefined &&
		pageSize > 0 &&
		Math.ceil(total / pageSize) > MAX_PAGES
	) {
		throw new Error(`data.gouv.fr: pagination exceeds ${MAX_PAGES} pages for ${resourceId}`);
	}
};

/**
 * Get only the first matching row without traversing subsequent pages.
 *
 * @param getJson - HTTP client.
 * @param resourceId - Resource identifier.
 * @param filters - API query parameters.
 * @returns The first row, if present.
 */
export const fetchTabularFirstRow = async (
	getJson: GetJson,
	resourceId: string,
	filters: Readonly<Record<string, string>>,
) => {
	const response = toRecord(await getJson(getTabularUrl(resourceId, filters)));

	if (!Array.isArray(response.data)) {
		throw new TypeError(`data.gouv.fr: invalid data for ${resourceId}`);
	}

	const [first] = toArray(response.data);

	return first === undefined ? undefined : toRecord(first);
};

const getTabularUrl = (resourceId: string, filters: Readonly<Record<string, string>>) => {
	return `${TABULAR_URL}/${resourceId}/data/?${new URLSearchParams(filters).toString()}`;
};

/**
 * Some column names embed a vintage (e.g. `CODGEO_2026`): resolve them by prefix.
 *
 * @param row - A row of the resource.
 * @param prefix - The stable start of the column name.
 * @returns The full column name, if any.
 */
export const findColumn = (row: Record<string, unknown>, prefix: string) => {
	return Object.keys(row).find((column) => {
		return column.startsWith(prefix);
	});
};
