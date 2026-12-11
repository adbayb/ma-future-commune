import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, test, vi } from "vitest";
import { createFakeAdapters } from "../create-adapters";
import { serializeCitySnapshot } from "../snapshot/city-snapshot";
import { createCitySnapshot } from "../snapshot/snapshot-ingestion";

describe("astro startup", () => {
	afterEach(() => {
		vi.unstubAllEnvs();
		vi.unstubAllGlobals();
		vi.resetModules();
	});

	test.each([undefined, "fake"])(
		"should use offline samples for DATA_SOURCE=%s",
		async (source) => {
			vi.stubEnv("DATA_SOURCE", source);

			const fetch = vi.fn();

			vi.stubGlobal("fetch", fetch);

			const { isDemoData, listCities } = await import("./index");
			const cities = await listCities();

			expect(isDemoData).toBe(true);

			expect(
				cities.some((city) => {
					return city.name === "Nantes";
				}),
			).toBe(true);

			expect(fetch).not.toHaveBeenCalled();
		},
	);

	test("should reject an invalid data source", async () => {
		vi.stubEnv("DATA_SOURCE", "reel");
		await expect(import("./index")).rejects.toThrow("DATA_SOURCE must be 'fake' or 'snapshot'");
	});

	test("should use a validated snapshot without accessing public APIs", async () => {
		const directory = await mkdtemp(join(tmpdir(), "city-snapshot-"));

		try {
			const path = join(directory, "cities.json");

			const snapshot = await createCitySnapshot(createFakeAdapters(), () => {
				return new Date("2026-01-02T03:04:05.000Z");
			});

			await writeFile(path, serializeCitySnapshot(snapshot));
			vi.stubEnv("DATA_SOURCE", "snapshot");
			vi.stubEnv("SNAPSHOT_FILE", path);

			const fetch = vi.fn();

			vi.stubGlobal("fetch", fetch);

			const startup = await import("./index");

			expect(startup.isDemoData).toBe(false);
			expect(startup.snapshotExportedAt).toBe(snapshot.exportedAt);
			await expect(startup.listCities()).resolves.toStrictEqual(snapshot.profiles);
			await expect(startup.getCityProfiles()).resolves.toStrictEqual(snapshot.profiles);
			expect(fetch).not.toHaveBeenCalled();
		} finally {
			await rm(directory, { force: true, recursive: true });
		}
	});
});
