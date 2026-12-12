import { describe, expect, test, vi } from "vitest";
import { DataGouvRentsAdapter } from "./rents-adapter";

const row = (cityCode: string, rent: number, type: string, count: number) => {
	return { INSEE_C: cityCode, loypredm2: rent, nbobs_com: count, TYPPRED: type };
};

const toPage = (data: unknown[]) => {
	return { data, links: { next: undefined }, meta: {} };
};

const APARTMENT_ROWS = [row("44109", 14.5, "commune", 65_568), row("56260", 11, "maille", 0)];
const HOUSE_ROWS = [row("44109", 12.1, "commune", 1200)];

describe(DataGouvRentsAdapter, () => {
	test("should merge apartment and house rents by commune and flag estimated ones", async () => {
		// The adapter queries the apartment resource first, then the house one.
		const getJson = vi
			.fn()
			.mockResolvedValueOnce(toPage(APARTMENT_ROWS))
			.mockResolvedValueOnce(toPage(HOUSE_ROWS));

		const result = await new DataGouvRentsAdapter(getJson).findByCityCodes([
			"44109",
			"56260",
			"99999",
		]);

		expect(result.get("44109")).toStrictEqual({
			apartments: { isEstimated: false, listingCount: 65_568, rentPerSquareMeter: 14.5 },
			houses: { isEstimated: false, listingCount: 1200, rentPerSquareMeter: 12.1 },
			year: 2025,
		});

		expect(result.get("56260")).toStrictEqual({
			apartments: { isEstimated: true, listingCount: 0, rentPerSquareMeter: 11 },
			houses: undefined,
			year: 2025,
		});

		expect(result.has("99999")).toBe(false);
		expect(getJson.mock.calls[0]?.[0]).toContain("INSEE_C__in=44109%2C56260%2C99999");
	});

	test("should weigh the arrondissements of Paris by their listings", async () => {
		const getJson = vi
			.fn()
			.mockResolvedValueOnce(
				toPage([row("75101", 30, "commune", 100), row("75102", 20, "commune", 300)]),
			)
			.mockResolvedValueOnce(toPage([]));

		const result = await new DataGouvRentsAdapter(getJson).findByCityCodes(["75056"]);

		expect(result.get("75056")).toStrictEqual({
			apartments: { isEstimated: false, listingCount: 400, rentPerSquareMeter: 22.5 },
			houses: undefined,
			year: 2025,
		});

		expect(getJson.mock.calls[0]?.[0]).toContain("75101");
		expect(getJson.mock.calls[0]?.[0]).toContain("75120");
	});
});
