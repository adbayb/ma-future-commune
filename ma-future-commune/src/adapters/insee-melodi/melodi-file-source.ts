import type { GetBytes, GetJson } from "../http";
import { isZipArchive, readZippedCsvRows, toArray, toNumber, toRecord, toText } from "../http";
import { countTotals } from "./melodi";
import type { MelodiObservation, MelodiQuery, MelodiSource } from "./melodi";

const CATALOG_URL = "https://api.insee.fr/melodi/catalog/";

export type MelodiFileSourceOptions = {
	/** Downloads dataset archives. */
	getBytes: GetBytes;
	/** Reads the Melodi catalog. */
	getJson: GetJson;
};

const DATA_FILE_PATTERN = /_data\.csv$/u;
const DOWNLOAD_ATTEMPTS = 3;

/**
 * Read whole INSEE Melodi datasets from their published CSV archives: a handful of downloads
 * replace thousands of rate-limited API pages. Each archive is downloaded once and each distinct
 * query is indexed once by commune; communes absent from a dataset are simply missing. Only the
 * most aggregated series per commune, period, and key is kept, as the API selection would, so
 * national breakdowns fit in memory.
 *
 * @param options - The catalog and download clients.
 * @returns A source answering any batch of communes from memory.
 */
export const createMelodiFileSource = (options: MelodiFileSourceOptions): MelodiSource => {
	const archives = new Map<string, Promise<Uint8Array>>();
	const indexes = new Map<string, Promise<ReadonlyMap<string, MelodiObservation[]>>>();

	const getArchive = async (dataset: string) => {
		const existing = archives.get(dataset);

		if (existing !== undefined) {
			return existing;
		}

		const archive = (async () => {
			return downloadArchive(
				options.getBytes,
				await findArchiveUrl(options.getJson, dataset),
			);
		})();

		archives.set(dataset, archive);

		return archive;
	};

	const getIndex = async (query: MelodiQuery) => {
		const key = JSON.stringify([query.dataset, query.keyDimension, query.filters]);
		const existing = indexes.get(key);

		if (existing !== undefined) {
			return existing;
		}

		const index = (async () => {
			const byCity = new Map<string, Map<string, MelodiObservation>>();
			const archive = await getArchive(query.dataset);

			const found = readZippedCsvRows(archive, DATA_FILE_PATTERN, ";", (fields, columns) => {
				const observation = toObservation(fields, columns, query);

				if (observation === undefined) {
					return;
				}

				const series =
					byCity.get(observation.cityCode) ?? new Map<string, MelodiObservation>();

				const seriesKey = `${observation.year}|${observation.key}`;
				const current = series.get(seriesKey);

				if (current === undefined || countTotals(observation) > countTotals(current)) {
					series.set(seriesKey, observation);
				}

				byCity.set(observation.cityCode, series);
			});

			if (!found || byCity.size === 0) {
				throw new Error(`INSEE Melodi: no commune observation in ${query.dataset}`);
			}

			return new Map<string, MelodiObservation[]>(
				Array.from(byCity, ([cityCode, series]) => {
					return [cityCode, [...series.values()]];
				}),
			);
		})();

		indexes.set(key, index);

		return index;
	};

	return async (query) => {
		const byCity = await getIndex(query);

		return query.cityCodes.flatMap((cityCode) => {
			return byCity.get(cityCode) ?? [];
		});
	};
};

// A successful response can still be truncated or not be an archive: download it again.
const downloadArchive = async (getBytes: GetBytes, url: string) => {
	let bytes: Uint8Array = new Uint8Array();

	for (let attempt = 1; attempt <= DOWNLOAD_ATTEMPTS; attempt += 1) {
		bytes = await getBytes(url);

		if (isZipArchive(bytes)) {
			return bytes;
		}

		console.warn(`INSEE Melodi: invalid archive from ${url} (attempt ${attempt})`);
	}

	const start = new TextDecoder().decode(bytes.subarray(0, 120)).replaceAll(/\s+/gu, " ");

	throw new Error(
		`INSEE Melodi: invalid archive from ${url} (${bytes.length} bytes, starting with "${start}")`,
	);
};

const findArchiveUrl = async (getJson: GetJson, dataset: string) => {
	const products = toArray(toRecord(await getJson(`${CATALOG_URL}${dataset}`)).product)
		.map((product) => {
			return toRecord(product);
		})
		.filter((product) => {
			return product.format === "CSV" && product.language === "FR";
		})
		.toSorted((left, right) => {
			return (toText(left.issued) ?? "").localeCompare(toText(right.issued) ?? "");
		});

	const url = toText(products.at(-1)?.accessURL);

	if (url === undefined) {
		throw new Error(`INSEE Melodi: no CSV archive listed for ${dataset}`);
	}

	return url;
};

const toObservation = (
	fields: readonly string[],
	columns: ReadonlyMap<string, number>,
	query: MelodiQuery,
): MelodiObservation | undefined => {
	const field = (column: string) => {
		const index = columns.get(column);

		return index === undefined ? undefined : fields[index];
	};

	// Cheap rejections first: national files hold every geography and breakdown.
	if (field("GEO_OBJECT") !== "COM") {
		return undefined;
	}

	for (const [dimension, values] of Object.entries(query.filters)) {
		if (!values.includes(field(dimension) ?? "")) {
			return undefined;
		}
	}

	const rawValue = field("OBS_VALUE");
	// Statistical secrecy leaves the value empty.
	const value = rawValue === "" ? undefined : toNumber(rawValue);
	const cityCode = field("GEO");
	const key = field(query.keyDimension);
	const year = toNumber(field("TIME_PERIOD")?.slice(0, 4));

	if (
		value === undefined ||
		cityCode === undefined ||
		key === undefined ||
		key === "" ||
		year === undefined
	) {
		return undefined;
	}

	const dimensions: Record<string, string> = {};

	for (const [column, index] of columns) {
		if (column !== "OBS_VALUE") {
			dimensions[column] = fields[index] ?? "";
		}
	}

	return { key, cityCode, dimensions, value, year };
};
