import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import type { AirQuality, HousingZone } from "../../hexagon";
import { createFakeAdapters } from "../create-adapters";
import { SOURCE_NAMES } from "./national-snapshot";
import { createCitySnapshot } from "./snapshot-ingestion";
import type { SourceSnapshot } from "./source-snapshot";
import {
	createSnapshotLookups,
	createSourceSnapshot,
	formatSourceReport,
	readSourceSnapshot,
	writeSourceSnapshot,
} from "./source-snapshot";

const NOW = new Date("2026-12-07T00:00:00.000Z");

const now = () => {
	return NOW;
};

const createAllSourceSnapshots = async () => {
	const dependencies = createFakeAdapters();
	const snapshots = new Map<SourceSnapshot["source"], SourceSnapshot>();

	for (const source of SOURCE_NAMES) {
		snapshots.set(source, await createSourceSnapshot(dependencies, source, now));
	}

	return snapshots;
};

describe("source snapshots", () => {
	let directory: string;

	beforeEach(async () => {
		directory = await mkdtemp(join(tmpdir(), "source-snapshots-"));
	});

	afterEach(async () => {
		vi.restoreAllMocks();
		await rm(directory, { force: true, recursive: true });
	});

	test("should round-trip maps and absent fields", async () => {
		const snapshot = await createSourceSnapshot(createFakeAdapters(), "populationHistory", now);

		await writeSourceSnapshot(directory, snapshot);

		const read = await readSourceSnapshot(directory, "populationHistory");

		// Entries come back as plain objects: hydration gives their prototypes back.
		expect(read).toStrictEqual({
			...snapshot,
			entries: snapshot.entries.map(([code, entry]) => {
				return [code, { ...(entry as object) }];
			}),
		});
	});

	test("should rehydrate entities with their behavior from a written snapshot", async () => {
		const snapshot = await createSourceSnapshot(createFakeAdapters(), "airQuality", now);

		await writeSourceSnapshot(directory, snapshot);

		const read = (await readSourceSnapshot(directory, "airQuality")) as SourceSnapshot;
		const previous = await createAllSourceSnapshots();
		const { lookups } = createSnapshotLookups(new Map([["airQuality", read]]), previous, NOW);

		const found = await lookups.airQuality.findByCityCodes(
			snapshot.entries.map(([code]) => {
				return code;
			}),
		);

		expect(found.size).toBeGreaterThan(0);

		expect(
			Array.from(found.values(), (entry) => {
				return entry.getGoodDaysShare();
			}),
		).toStrictEqual(
			snapshot.entries.map(([, entry]) => {
				return (entry as AirQuality).getGoodDaysShare();
			}),
		);
	});

	test("should rehydrate the housing zone from both the object and the legacy bare-code checkpoints", async () => {
		const base = await createSourceSnapshot(createFakeAdapters(), "housingZoning", now);

		const legacy: SourceSnapshot = {
			...base,
			entries: base.entries.map(([code, entry]) => {
				return [code, (entry as HousingZone).code];
			}),
		};

		const previous = await createAllSourceSnapshots();

		const codes = base.entries.map(([code]) => {
			return code;
		});

		for (const snapshot of [base, legacy]) {
			await writeSourceSnapshot(directory, snapshot);

			const read = (await readSourceSnapshot(directory, "housingZoning")) as SourceSnapshot;

			const { lookups } = createSnapshotLookups(
				new Map([["housingZoning", read]]),
				previous,
				NOW,
			);

			const found = await lookups.housingZoning.findByCityCodes(codes);

			expect([...found]).toStrictEqual(base.entries);
		}
	});

	test.each(["climate", "naturalRisks", "presidentialElection", "transport"] as const)(
		"should round-trip the %s entities, including nested arrays and absent fields",
		async (source) => {
			const snapshot = await createSourceSnapshot(createFakeAdapters(), source, now);

			await writeSourceSnapshot(directory, snapshot);

			const read = (await readSourceSnapshot(directory, source)) as SourceSnapshot;
			const previous = await createAllSourceSnapshots();
			const { lookups } = createSnapshotLookups(new Map([[source, read]]), previous, NOW);

			const found = await lookups[source].findByCityCodes(
				snapshot.entries.map(([code]) => {
					return code;
				}),
			);

			expect(found.size).toBeGreaterThan(0);
			expect([...found]).toStrictEqual(snapshot.entries);
		},
	);

	test("should report a missing source snapshot as absent", async () => {
		await expect(readSourceSnapshot(directory, "transport")).resolves.toBeUndefined();
	});

	test("should assemble the same profiles as a direct ingestion", async () => {
		const { lookups, origins } = createSnapshotLookups(
			await createAllSourceSnapshots(),
			new Map(),
			NOW,
		);

		const dependencies = createFakeAdapters();
		const assembled = await createCitySnapshot({ ...dependencies, ...lookups }, now);
		const direct = await createCitySnapshot(dependencies, now);

		expect(assembled.profiles).toStrictEqual(direct.profiles);

		expect(
			origins.every(({ stale }) => {
				return !stale;
			}),
		).toBe(true);
	});

	test("should reuse a recent previous snapshot for a failed source", async () => {
		vi.spyOn(console, "warn").mockImplementation(() => {
			/* Empty */
		});

		const previous = await createAllSourceSnapshots();
		const current = new Map(previous);

		current.delete("naturalRisks");

		const { origins } = createSnapshotLookups(current, previous, NOW);

		expect(
			origins.find(({ source }) => {
				return source === "naturalRisks";
			})?.stale,
		).toBe(true);

		expect(formatSourceReport(origins, 3)).toContain("| naturalRisks |");
	});

	test("should reject a failed source without a recent previous snapshot", async () => {
		const previous = await createAllSourceSnapshots();
		const current = new Map(previous);

		current.delete("naturalRisks");

		expect(() => {
			createSnapshotLookups(current, new Map(), NOW);
		}).toThrow("naturalRisks is unavailable and has no previous snapshot");

		const later = new Date(NOW.getTime() + 96 * 24 * 60 * 60 * 1000);

		expect(() => {
			createSnapshotLookups(current, previous, later);
		}).toThrow("naturalRisks is unavailable and its previous snapshot is 96 days old");
	});
});
