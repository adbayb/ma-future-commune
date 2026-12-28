import { randomUUID } from "node:crypto";
import { mkdir, rename, rm, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { GetCityProfiles } from "../../hexagon";
import { parseCitySnapshot, serializeCitySnapshot } from "./city-snapshot";
import type { CitySnapshot } from "./city-snapshot";

type GetCityProfilesDependencies = ConstructorParameters<typeof GetCityProfiles>[0];

/**
 * Build a snapshot only after every source has completed successfully.
 *
 * @param dependencies - Data sources.
 * @param now - Clock read after ingestion.
 * @returns A validated snapshot.
 */
export const createCitySnapshot = async (
	dependencies: GetCityProfilesDependencies,
	now: () => Date,
): Promise<CitySnapshot> => {
	const profiles = await new GetCityProfiles(dependencies).getCityProfiles();

	const snapshot: CitySnapshot = {
		exportedAt: now().toISOString(),
		profiles,
		schemaVersion: 1,
	};

	return parseCitySnapshot(serializeCitySnapshot(snapshot));
};

/**
 * Atomically replace an output file only after the snapshot passes validation.
 *
 * @param path - Destination file.
 * @param snapshot - Snapshot to publish locally.
 */
export const writeCitySnapshot = async (path: string, snapshot: CitySnapshot): Promise<void> => {
	const json = serializeCitySnapshot(snapshot);

	parseCitySnapshot(json);
	await mkdir(dirname(path), { recursive: true });

	const temporaryPath = `${path}.${randomUUID()}.tmp`;

	try {
		await writeFile(temporaryPath, json, { flag: "wx" });
		await rename(temporaryPath, path);
	} finally {
		await rm(temporaryPath, { force: true });
	}
};
