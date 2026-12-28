import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import { z } from "zod";
import { createFakeAdapters } from "../create-adapters";
import { createCitySnapshot, writeCitySnapshot } from "./snapshot-ingestion";

describe("snapshot ingestion", () => {
	test("should reject source failures before producing a snapshot", async () => {
		const dependencies = createFakeAdapters();

		dependencies.incomeStatistics = {
			findByCityCodes() {
				throw new Error("source unavailable");
			},
		};

		await expect(
			createCitySnapshot(dependencies, () => {
				return new Date();
			}),
		).rejects.toThrow("source unavailable");
	});

	test("should preserve the existing snapshot if the replacement is invalid", async () => {
		const directory = await mkdtemp(join(tmpdir(), "city-ingest-"));
		const path = join(directory, "cities.json");

		try {
			await writeFile(path, "previous");

			const snapshot = await createCitySnapshot(createFakeAdapters(), () => {
				return new Date();
			});

			await expect(
				writeCitySnapshot(path, { ...snapshot, exportedAt: "invalid" }),
			).rejects.toThrow(z.ZodError);

			await expect(readFile(path, "utf8")).resolves.toBe("previous");
		} finally {
			await rm(directory, { force: true, recursive: true });
		}
	});

	test("should create the output directory when writing a snapshot", async () => {
		const directory = await mkdtemp(join(tmpdir(), "city-ingest-"));
		const path = join(directory, "snapshot", "cities.json");

		try {
			const snapshot = await createCitySnapshot(createFakeAdapters(), () => {
				return new Date("2025-01-01T00:00:00.000Z");
			});

			await writeCitySnapshot(path, snapshot);

			expect(JSON.parse(await readFile(path, "utf8"))).toMatchObject({
				exportedAt: snapshot.exportedAt,
				schemaVersion: 1,
			});
		} finally {
			await rm(directory, { force: true, recursive: true });
		}
	});
});
