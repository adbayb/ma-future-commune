import { afterEach, describe, expect, test, vi } from "vitest";
import { GeoportailUrbanismePlanningDocumentAdapter } from "../../adapters/geoportail-urbanisme/geoportail-urbanisme-planning-document";
import { HttpError } from "../../adapters/http";
import { createFakeAdapters } from "../create-adapters";
import { restrictToSample, validateSampleSnapshot } from "./sample-snapshot";
import { createCitySnapshot } from "./snapshot-ingestion";

describe("sample snapshot", () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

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

	test("should warn without rejecting a sample where a source returned nothing", async () => {
		const warning = vi.spyOn(console, "warn").mockImplementation(() => {
			/* Empty */
		});

		const dependencies = createFakeAdapters();

		dependencies.naturalRisks = {
			findByCityCodes: vi.fn().mockResolvedValue(new Map()),
		};

		const snapshot = await createCitySnapshot(dependencies, () => {
			return new Date();
		});

		expect(() => {
			validateSampleSnapshot(snapshot);
		}).not.toThrow();

		expect(warning).toHaveBeenCalledWith(
			expect.stringContaining("Sample snapshot has no data for: naturalRisks"),
		);
	});

	test("should allow national ingestion after planning document requests exhaust HTTP 503 retries", async () => {
		const warning = vi.spyOn(console, "warn").mockImplementation(() => {
			/* Empty */
		});

		const dependencies = createFakeAdapters();

		dependencies.planningDocument = new GeoportailUrbanismePlanningDocumentAdapter({
			getGeoJson: vi.fn(),
			getGpuJson: vi
				.fn()
				.mockRejectedValue(
					new HttpError("https://www.geoportail-urbanisme.gouv.fr/api/document", 503),
				),
		});

		const snapshot = await createCitySnapshot(dependencies, () => {
			return new Date();
		});

		expect(() => {
			validateSampleSnapshot(snapshot);
		}).not.toThrow();

		expect(warning).toHaveBeenCalledWith(
			expect.stringContaining("Sample snapshot has no data for: planningDocument"),
		);
	});

	test("should still reject an empty sample directory", async () => {
		const snapshot = await createCitySnapshot(createFakeAdapters(), () => {
			return new Date();
		});

		expect(() => {
			validateSampleSnapshot({ ...snapshot, profiles: [] });
		}).toThrow("Sample snapshot has no communes");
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
