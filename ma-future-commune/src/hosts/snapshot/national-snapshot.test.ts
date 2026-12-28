import { afterEach, describe, expect, test, vi } from "vitest";
import { GeorisquesNaturalRisksAdapter } from "../../adapters/georisques/georisques-natural-risks";
import { HttpError } from "../../adapters/http";
import { createFakeAdapters } from "../create-adapters";
import {
	guardNationalDirectory,
	guardNationalSource,
	validateNationalSnapshot,
} from "./national-snapshot";
import { createCitySnapshot } from "./snapshot-ingestion";

describe("national snapshot validation", () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	test("should reject source-wide missing records despite graceful lookup recovery", async () => {
		vi.spyOn(console, "warn").mockImplementation(() => {
			/* Empty */
		});

		const dependencies = createFakeAdapters();
		const error = new HttpError("https://georisques.gouv.fr/api/v1/missing", 404);

		dependencies.naturalRisks = new GeorisquesNaturalRisksAdapter(
			vi.fn().mockRejectedValue(error),
		);

		const sample = await createCitySnapshot(dependencies, () => {
			return new Date();
		});

		const profiles = Array.from({ length: 3000 }).flatMap(() => {
			return sample.profiles;
		});

		expect(() => {
			validateNationalSnapshot({ ...sample, profiles });
		}).toThrow("naturalRisks coverage");
	});

	test("should reject insufficient national coverage", async () => {
		const snapshot = await createCitySnapshot(createFakeAdapters(), () => {
			return new Date();
		});

		expect(() => {
			validateNationalSnapshot(snapshot);
		}).toThrow("fewer than 30000 communes");
	});

	test("should still reject a national source with no planning documents", async () => {
		const planningDocument = {
			findByCityCodes: vi.fn().mockResolvedValue(new Map()),
		};

		await expect(
			guardNationalSource("planningDocument", planningDocument).findByCityCodes(["97411"]),
		).rejects.toThrow("insufficient planningDocument coverage");
	});

	test("should reject a major drop in source coverage", async () => {
		const sample = await createCitySnapshot(createFakeAdapters(), () => {
			return new Date();
		});

		const profiles = Array.from({ length: 3000 }).flatMap(() => {
			return sample.profiles;
		});

		const previous = { ...sample, profiles };
		const reduced = structuredClone(profiles.slice(100));

		for (const profile of reduced) {
			profile.income = undefined;
		}

		const snapshot = {
			...previous,
			profiles: [...profiles.slice(0, 100), ...reduced],
		};

		expect(() => {
			validateNationalSnapshot(snapshot, previous);
		}).toThrow("income coverage");
	});

	test("should fail fast on a duplicate directory code before querying sources", async () => {
		const dependencies = createFakeAdapters();
		const cities = await dependencies.cityDirectory.findAll();
		const transport = vi.spyOn(dependencies.transport, "findByCityCodes");

		dependencies.cityDirectory = {
			findAll: vi.fn().mockResolvedValue([...cities, ...cities.slice(0, 1)]),
		};

		await expect(
			createCitySnapshot(
				{
					...dependencies,
					cityDirectory: guardNationalDirectory(dependencies.cityDirectory),
				},
				() => {
					return new Date();
				},
			),
		).rejects.toThrow("duplicate city codes");

		expect(transport).not.toHaveBeenCalled();
	});

	test("should fail fast on a small national directory", async () => {
		await expect(
			guardNationalDirectory(createFakeAdapters().cityDirectory).findAll(),
		).rejects.toThrow("fewer than 30000 communes");
	});

	test("should fail as soon as one source loses most of its previous coverage", async () => {
		vi.spyOn(console, "log").mockImplementation(() => {
			/* Empty */
		});

		const dependencies = createFakeAdapters();

		const sample = await createCitySnapshot(dependencies, () => {
			return new Date();
		});

		const previous = {
			...sample,
			profiles: Array.from({ length: 3000 }).flatMap(() => {
				return sample.profiles;
			}),
		};

		const guarded = guardNationalSource(
			"incomeStatistics",
			dependencies.incomeStatistics,
			previous,
		);

		const cityCodes = sample.profiles.map(({ code }) => {
			return code;
		});

		await expect(guarded.findByCityCodes(cityCodes)).rejects.toThrow(
			"insufficient income coverage",
		);
	});
});
