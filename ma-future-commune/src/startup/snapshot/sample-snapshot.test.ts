import { describe, expect, test, vi } from "vitest";
import { createFakeAdapters } from "../create-adapters";
import { restrictToSample, validateSampleSnapshot } from "./sample-snapshot";
import { createCitySnapshot } from "./snapshot-ingestion";

describe("sample snapshot", () => {
	test("should restrict ingestion to sample communes", async () => {
		const dependencies = createFakeAdapters();
		const cities = await dependencies.cityDirectory.findAll();

		const sampled = cities.slice(0, 1).map((city) => {
			return Object.assign(city, { code: "44109" });
		});

		const excluded = cities.slice(1, 2).map((city) => {
			return Object.assign(city, { code: "99999" });
		});

		dependencies.cityDirectory = {
			findAll: vi.fn().mockResolvedValue([...sampled, ...excluded]),
		};

		const restricted = await restrictToSample(dependencies).cityDirectory.findAll();

		expect(
			restricted.map(({ code }) => {
				return code;
			}),
		).toStrictEqual(["44109"]);
	});

	test("should reject a sample where a source returned nothing", async () => {
		const dependencies = createFakeAdapters();

		dependencies.naturalRisks = {
			findByCityCodes: vi.fn().mockResolvedValue(new Map()),
		};

		const snapshot = await createCitySnapshot(dependencies, () => {
			return new Date();
		});

		expect(() => {
			validateSampleSnapshot(snapshot);
		}).toThrow("Sample snapshot has no data for: naturalRisks");
	});

	test("should accept a sample where every source returned data", async () => {
		const snapshot = await createCitySnapshot(createFakeAdapters(), () => {
			return new Date();
		});

		expect(() => {
			validateSampleSnapshot(snapshot);
		}).not.toThrow();
	});
});
