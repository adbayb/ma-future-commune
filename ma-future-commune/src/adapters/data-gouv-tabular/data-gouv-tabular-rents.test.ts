import { describe, expect, test, vi } from "vitest";
import { Rents } from "../../hexagon";
import { DataGouvTabularRentsAdapter } from "./data-gouv-tabular-rents";

const row = (cityCode: string, rent: number, type: string, count: number) => {
	return { INSEE_C: cityCode, loypredm2: rent, nbobs_com: count, TYPPRED: type };
};

const toPage = (data: unknown[]) => {
	return { data, links: { next: undefined }, meta: {} };
};

const APARTMENT_ROWS = [row("44109", 14.5, "commune", 65_568), row("56260", 11, "maille", 0)];
const HOUSE_ROWS = [row("44109", 12.1, "commune", 1200)];
const APARTMENT_RESOURCE_ID = "55b34088-0964-415f-9df7-d87dd98a09be";
const HOUSE_RESOURCE_ID = "129f764d-b613-44e4-952c-5ff50a8c9b73";
const PAST_APARTMENT_RESOURCE_ID = "bc9d5d13-07cc-4d38-8254-88db065bd42b";

// Answers by resource: the current edition of each market, empty pages for the other ones.
const createGetJson = (
	apartments: unknown[],
	houses: unknown[],
	pastApartments: unknown[] = [],
) => {
	const getJson = vi.fn();

	getJson.mockImplementation((url: string) => {
		if (url.includes(APARTMENT_RESOURCE_ID)) {
			return toPage(apartments);
		}

		if (url.includes(HOUSE_RESOURCE_ID)) {
			return toPage(houses);
		}

		return toPage(url.includes(PAST_APARTMENT_RESOURCE_ID) ? pastApartments : []);
	});

	return getJson;
};

describe(DataGouvTabularRentsAdapter, () => {
	test("should merge apartment and house rents by commune and flag estimated ones", async () => {
		const getJson = createGetJson(APARTMENT_ROWS, HOUSE_ROWS, [
			row("44109", 13.2, "commune", 900),
		]);

		const result = await new DataGouvTabularRentsAdapter(getJson).findByCityCodes([
			"44109",
			"56260",
			"99999",
		]);

		expect(result.get("44109")).toStrictEqual(
			new Rents({
				apartments: { isEstimated: false, listingCount: 65_568, rentPerSquareMeter: 14.5 },
				history: [
					{ apartments: 13.2, houses: undefined, year: 2022 },
					{ apartments: undefined, houses: undefined, year: 2023 },
					{ apartments: undefined, houses: undefined, year: 2024 },
					{ apartments: 14.5, houses: 12.1, year: 2025 },
				],
				houses: { isEstimated: false, listingCount: 1200, rentPerSquareMeter: 12.1 },
				year: 2025,
			}),
		);

		expect(result.get("56260")).toStrictEqual(
			new Rents({
				apartments: { isEstimated: true, listingCount: 0, rentPerSquareMeter: 11 },
				history: [
					{ apartments: undefined, houses: undefined, year: 2022 },
					{ apartments: undefined, houses: undefined, year: 2023 },
					{ apartments: undefined, houses: undefined, year: 2024 },
					{ apartments: 11, houses: undefined, year: 2025 },
				],
				houses: undefined,
				year: 2025,
			}),
		);

		expect(result.has("99999")).toBe(false);
		expect(getJson.mock.calls[0]?.[0]).toContain("INSEE_C__in=44109%2C56260%2C99999");
	});

	test("should weigh the arrondissements of Paris by their listings", async () => {
		const getJson = createGetJson(
			[row("75101", 30, "commune", 100), row("75102", 20, "commune", 300)],
			[],
		);

		const result = await new DataGouvTabularRentsAdapter(getJson).findByCityCodes(["75056"]);

		expect(result.get("75056")).toStrictEqual(
			new Rents({
				apartments: { isEstimated: false, listingCount: 400, rentPerSquareMeter: 22.5 },
				history: [
					{ apartments: undefined, houses: undefined, year: 2022 },
					{ apartments: undefined, houses: undefined, year: 2023 },
					{ apartments: undefined, houses: undefined, year: 2024 },
					{ apartments: 22.5, houses: undefined, year: 2025 },
				],
				houses: undefined,
				year: 2025,
			}),
		);

		expect(getJson.mock.calls[0]?.[0]).toContain("75101");
		expect(getJson.mock.calls[0]?.[0]).toContain("75120");
	});
});
