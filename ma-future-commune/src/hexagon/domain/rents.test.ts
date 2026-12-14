import { describe, expect, test } from "vitest";
import { getGrossYield } from "./rents";
import type { Rents } from "./rents";

const rents: Rents = {
	apartments: { isEstimated: false, listingCount: 100, rentPerSquareMeter: 15 },
	history: [],
	houses: { isEstimated: false, listingCount: 10, rentPerSquareMeter: 10 },
	year: 2025,
};

describe(getGrossYield, () => {
	test("should compute the yearly rent over the price", () => {
		expect(
			getGrossYield(
				{ ...rents, houses: undefined },
				{
					apartments: { medianPricePerSquareMeter: 3600, salesCount: 10 },
					history: [],
					houses: undefined,
					year: 2024,
				},
			),
		).toBeCloseTo(5, 5);
	});

	test("should weigh each market by its number of sales", () => {
		const result = getGrossYield(rents, {
			apartments: { medianPricePerSquareMeter: 3600, salesCount: 3 },
			history: [],
			houses: { medianPricePerSquareMeter: 4000, salesCount: 1 },
			year: 2024,
		});

		// Apartments yield 5 %, houses 3 %: (5 * 3 + 3 * 1) / 4.
		expect(result).toBeCloseTo(4.5, 5);
	});

	test("should ignore markets lacking a rent or a price", () => {
		expect(
			getGrossYield(
				{ ...rents, apartments: undefined },
				{
					apartments: { medianPricePerSquareMeter: 3600, salesCount: 5 },
					history: [],
					houses: { medianPricePerSquareMeter: 4000, salesCount: undefined },
					year: 2024,
				},
			),
		).toBeCloseTo(3, 5);
	});

	test("should return nothing without any comparable market", () => {
		expect(
			getGrossYield(
				{ ...rents, houses: undefined },
				{ apartments: undefined, history: [], houses: undefined, year: 2024 },
			),
		).toBeUndefined();
	});
});
