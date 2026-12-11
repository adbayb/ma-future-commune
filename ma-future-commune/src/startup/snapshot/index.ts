import { readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { createRealAdapters } from "../create-adapters";
import type { CitySnapshot } from "./city-snapshot";
import { parseCitySnapshot } from "./city-snapshot";
import type { SourceName } from "./national-snapshot";
import {
	guardNationalDirectory,
	guardNationalSource,
	SOURCE_NAMES,
	validateNationalSnapshot,
} from "./national-snapshot";
import { restrictToSample, validateSampleSnapshot } from "./sample-snapshot";
import { createCitySnapshot, writeCitySnapshot } from "./snapshot-ingestion";
import type { SourceSnapshot } from "./source-snapshot";
import {
	createSnapshotLookups,
	createSourceSnapshot,
	formatSourceReport,
	readSourceSnapshot,
	writeSourceSnapshot,
} from "./source-snapshot";

const USAGE = `Usage:
  pnpm ingest sample <snapshot-file>
  pnpm ingest source <source> <sources-directory> [previous-snapshot-file]
  pnpm ingest sources <sources-directory> [previous-snapshot-file]
  pnpm ingest assemble <snapshot-file> <sources-directory> [previous-sources-directory] [previous-snapshot-file]

Sources: ${SOURCE_NAMES.join(", ")}`;

const now = () => {
	return new Date();
};

const readPrevious = async (path: string | undefined) => {
	return path === undefined ? undefined : parseCitySnapshot(await readFile(path, "utf8"));
};

const createAdapters = (directory: string) => {
	const cacheDirectory = join(directory, "http-cache-v1");

	console.log(
		`HTTP checkpoints: ${cacheDirectory} (successful JSON responses, maximum age 7 days)`,
	);

	return createRealAdapters(cacheDirectory);
};

const isSourceName = (value: string | undefined): value is SourceName => {
	return SOURCE_NAMES.includes(value as SourceName);
};

/**
 * Exercise every source on a few edge-case communes within minutes.
 *
 * @param output - Sample snapshot file.
 */
const ingestSample = async (output: string) => {
	const adapters = restrictToSample(createAdapters(dirname(output)));
	const snapshot = await createCitySnapshot(adapters, now);

	validateSampleSnapshot(snapshot);
	await writeCitySnapshot(output, snapshot);
	console.log(`Sample snapshot exported: ${snapshot.profiles.length} communes`);
};

type Adapters = ReturnType<typeof createAdapters>;

const exportSource = async (
	source: SourceName,
	adapters: Adapters,
	directory: string,
	previous: CitySnapshot | undefined,
) => {
	const snapshot = await createSourceSnapshot(
		{
			...adapters,
			cityDirectory: guardNationalDirectory(adapters.cityDirectory, previous),
			[source]: guardNationalSource(source, adapters[source], previous),
		},
		source,
		now,
	);

	await writeSourceSnapshot(directory, snapshot);
	console.log(`Source exported: ${source}, ${snapshot.entries.length} communes`);
};

/**
 * Query one source nationally.
 *
 * @param source - The source.
 * @param directory - Source snapshots directory.
 * @param previousPath - Last published city snapshot, for coverage checks.
 */
const ingestSource = async (source: SourceName, directory: string, previousPath?: string) => {
	await exportSource(
		source,
		createAdapters(directory),
		directory,
		await readPrevious(previousPath),
	);
};

/**
 * Query every source nationally in one process, so archives shared by several sources are
 * downloaded once. Each source is exported as soon as it completes and a failing source does not
 * stop the others; it makes the command fail at the end, leaving assembly to reuse its previous
 * snapshot.
 *
 * @param directory - Source snapshots directory.
 * @param previousPath - Last published city snapshot, for coverage checks.
 */
const ingestSources = async (directory: string, previousPath?: string) => {
	const previous = await readPrevious(previousPath);
	const adapters = createAdapters(directory);

	const results = await Promise.allSettled(
		SOURCE_NAMES.map(async (source) => {
			return exportSource(source, adapters, directory, previous);
		}),
	);

	const failed = results.flatMap((result, index) => {
		if (result.status === "fulfilled") {
			return [];
		}

		console.error(`Source failed: ${SOURCE_NAMES[index]}`, result.reason);

		return [SOURCE_NAMES[index]];
	});

	if (failed.length > 0) {
		throw new Error(`Sources failed: ${failed.join(", ")}`);
	}
};

const readSourceSnapshots = async (directory: string | undefined) => {
	const snapshots = new Map<SourceName, SourceSnapshot>();

	if (directory === undefined) {
		return snapshots;
	}

	for (const source of SOURCE_NAMES) {
		const snapshot = await readSourceSnapshot(directory, source);

		if (snapshot !== undefined) {
			snapshots.set(source, snapshot);
		}
	}

	return snapshots;
};

/**
 * Combine source snapshots, reusing previous ones for failed sources, into the city snapshot.
 *
 * @param output - City snapshot file; its report is written next to it.
 * @param directory - Source snapshots of this run.
 * @param previousDirectory - Source snapshots of the last published run.
 * @param previousPath - Last published city snapshot.
 */
const assemble = async (
	output: string,
	directory: string,
	previousDirectory?: string,
	previousPath?: string,
) => {
	const previous = await readPrevious(previousPath);

	const { lookups, origins } = createSnapshotLookups(
		await readSourceSnapshots(directory),
		await readSourceSnapshots(previousDirectory),
		now(),
	);

	const cityDirectory = guardNationalDirectory(
		createAdapters(dirname(output)).cityDirectory,
		previous,
	);

	const snapshot = await createCitySnapshot({ ...lookups, cityDirectory }, now);

	validateNationalSnapshot(snapshot, previous);
	await writeCitySnapshot(output, snapshot);

	await writeFile(
		join(dirname(output), "report.md"),
		formatSourceReport(origins, snapshot.profiles.length),
	);

	console.log(
		`Snapshot exported: ${snapshot.profiles.length} communes at ${snapshot.exportedAt}`,
	);
};

const [command, ...parameters] = process.argv.slice(2);
const [first, second, third, fourth] = parameters;

if (command === "sample" && first !== undefined) {
	// oxlint-disable-next-line node/no-top-level-await -- This executable is never loaded with require.
	await ingestSample(first);
} else if (command === "sources" && first !== undefined) {
	// oxlint-disable-next-line node/no-top-level-await -- This executable is never loaded with require.
	await ingestSources(first, second);
} else if (command === "source" && isSourceName(first) && second !== undefined) {
	// oxlint-disable-next-line node/no-top-level-await -- This executable is never loaded with require.
	await ingestSource(first, second, third);
} else if (command === "assemble" && first !== undefined && second !== undefined) {
	// oxlint-disable-next-line node/no-top-level-await -- This executable is never loaded with require.
	await assemble(first, second, third, fourth);
} else {
	throw new Error(USAGE);
}
