import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { promisify } from "node:util";
import { gunzip, gzip } from "node:zlib";
import type { GetCityProfiles } from "../../hexagon";
import { hydrateLookupEntry } from "./hydrate-lookup-entry";
import type { SourceName } from "./national-snapshot";
import { SOURCE_NAMES } from "./national-snapshot";

/** Raw lookup result of one source, published next to the city snapshot. */
export type SourceSnapshot = {
	entries: readonly (readonly [string, unknown])[];
	exportedAt: string;
	schemaVersion: 1;
	source: SourceName;
};

type GetCityProfilesDependencies = ConstructorParameters<typeof GetCityProfiles>[0];

type Lookups = Omit<GetCityProfilesDependencies, "cityDirectory">;

/** How each source of an assembled snapshot was obtained. */
type SourceOrigin = {
	communes: number;
	exportedAt: string;
	source: SourceName;
	stale: boolean;
};

const compress = promisify(gzip);
const decompress = promisify(gunzip);
// Three missed monthly refreshes: older data must not be published silently.
const MAX_STALE_DAYS = 95;
const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * File of a source snapshot inside a directory.
 *
 * @param directory - Source snapshots directory.
 * @param source - The source.
 * @returns Its path.
 */
const getSourceSnapshotPath = (directory: string, source: SourceName) => {
	return join(directory, `${source}.json.gz`);
};

/**
 * Query one source for every commune, so each source can run, fail, and retry independently.
 *
 * @param dependencies - Data sources.
 * @param source - The source to query.
 * @param now - Clock read after the lookup.
 * @returns The source snapshot.
 */
export const createSourceSnapshot = async (
	dependencies: GetCityProfilesDependencies,
	source: SourceName,
	now: () => Date,
): Promise<SourceSnapshot> => {
	const cities = await dependencies.cityDirectory.findAll();

	const result: ReadonlyMap<string, unknown> = await dependencies[source].findByCityCodes(
		cities.map(({ code }) => {
			return code;
		}),
	);

	return { entries: [...result], exportedAt: now().toISOString(), schemaVersion: 1, source };
};

/**
 * Atomically write a source snapshot; maps are tagged so they survive JSON.
 *
 * @param directory - Source snapshots directory.
 * @param snapshot - The source snapshot.
 */
export const writeSourceSnapshot = async (directory: string, snapshot: SourceSnapshot) => {
	const path = getSourceSnapshotPath(directory, snapshot.source);

	const json = JSON.stringify(snapshot, (_key, value: unknown) => {
		return value instanceof Map ? { $map: [...value] } : value;
	});

	const temporaryPath = `${path}.${randomUUID()}.tmp`;

	await mkdir(dirname(path), { recursive: true });

	try {
		await writeFile(temporaryPath, await compress(json), { flag: "wx" });
		await rename(temporaryPath, path);
	} finally {
		await rm(temporaryPath, { force: true });
	}
};

/**
 * Read a source snapshot, or nothing when the file does not exist.
 *
 * @param directory - Source snapshots directory.
 * @param source - The source.
 * @returns The source snapshot, if present.
 */
export const readSourceSnapshot = async (
	directory: string,
	source: SourceName,
): Promise<SourceSnapshot | undefined> => {
	let bytes: Buffer;

	try {
		bytes = await readFile(getSourceSnapshotPath(directory, source));
	} catch (error) {
		if (error instanceof Error && "code" in error && error.code === "ENOENT") {
			return undefined;
		}

		throw error;
	}

	const json = await decompress(bytes);

	const snapshot: unknown = JSON.parse(json.toString("utf8"), (_key, value: unknown) => {
		if (typeof value === "object" && value !== null && "$map" in value) {
			return new Map(value.$map as [unknown, unknown][]);
		}

		// Absent optional fields are omitted, as the ports expect.
		return value === null ? undefined : value;
	});

	if (
		typeof snapshot !== "object" ||
		snapshot === null ||
		!("source" in snapshot) ||
		snapshot.source !== source ||
		!("schemaVersion" in snapshot) ||
		snapshot.schemaVersion !== 1 ||
		!("entries" in snapshot) ||
		!Array.isArray(snapshot.entries) ||
		!("exportedAt" in snapshot) ||
		typeof snapshot.exportedAt !== "string"
	) {
		throw new TypeError(`Invalid source snapshot for ${source}`);
	}

	return snapshot as SourceSnapshot;
};

/**
 * Serve every source from its fresh snapshot, or else from the previous one when recent enough, so
 * one failing source no longer blocks the refresh of the others.
 *
 * @param current - Source snapshots of this run.
 * @param previous - Source snapshots of the last published run.
 * @param now - Current time.
 * @returns The lookups, and where each source comes from.
 */
export const createSnapshotLookups = (
	current: ReadonlyMap<SourceName, SourceSnapshot>,
	previous: ReadonlyMap<SourceName, SourceSnapshot>,
	now: Date,
): { lookups: Lookups; origins: SourceOrigin[] } => {
	const lookups: Record<string, unknown> = {};
	const origins: SourceOrigin[] = [];

	for (const source of SOURCE_NAMES) {
		const fresh = current.get(source);
		const snapshot = fresh ?? previous.get(source);

		if (snapshot === undefined) {
			throw new Error(`Source ${source} is unavailable and has no previous snapshot`);
		}

		const ageDays = (now.getTime() - Date.parse(snapshot.exportedAt)) / DAY_MS;

		if (fresh === undefined && ageDays > MAX_STALE_DAYS) {
			throw new Error(
				`Source ${source} is unavailable and its previous snapshot is ${Math.floor(ageDays)} days old`,
			);
		}

		if (fresh === undefined) {
			console.warn(`[${source}] Reusing the snapshot exported at ${snapshot.exportedAt}`);
		}

		const data = new Map(
			snapshot.entries.map(([cityCode, value]) => {
				return [cityCode, hydrateLookupEntry(source, value)] as const;
			}),
		);

		lookups[source] = {
			async findByCityCodes(cityCodes: readonly string[]) {
				await Promise.resolve();

				return new Map(
					cityCodes.flatMap((cityCode) => {
						return data.has(cityCode) ? [[cityCode, data.get(cityCode)] as const] : [];
					}),
				);
			},
		};

		origins.push({
			communes: data.size,
			exportedAt: snapshot.exportedAt,
			source,
			stale: fresh === undefined,
		});
	}

	return { lookups: lookups as Lookups, origins };
};

/**
 * Markdown summary of an assembled snapshot, used as release notes.
 *
 * @param origins - Where each source comes from.
 * @param communes - Communes in the snapshot.
 * @returns The report.
 */
export const formatSourceReport = (origins: readonly SourceOrigin[], communes: number) => {
	const rows = origins.map(({ communes: count, exportedAt, source, stale }) => {
		const share = communes === 0 ? 0 : (count / communes) * 100;

		return `| ${source} | ${count} | ${share.toFixed(1)} % | ${exportedAt} | ${stale ? "⚠️ précédent" : "✅"} |`;
	});

	return [
		`Instantané des données publiques : ${communes} communes.`,
		"",
		"| Source | Communes | Couverture | Exportée le | État |",
		"| --- | --- | --- | --- | --- |",
		...rows,
		"",
	].join("\n");
};
