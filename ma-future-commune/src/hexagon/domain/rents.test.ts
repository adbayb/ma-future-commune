import { describe, expect, test } from "vitest";
import { RealEstatePrices } from "./real-estate-prices";
import { Rents } from "./rents";

const createRents = (overrides: Partial<ConstructorParameters<typeof Rents>[0]> = {}) => {
	return new Rents({
		apartments: { isEstimated: false, listingCount: 100, rentPerSquareMeter: 15 },
		history: [],
		houses: { isEstimated: false, listingCount: 10, rentPerSquareMeter: 10 },
		year: 2025,
		...overrides,
	});
};

describe(Rents, () => {
	test("should compute the yearly rent over the price", () => {
		expect(
			createRents({ houses: undefined }).getGrossYield(
				new RealEstatePrices({
					apartments: { medianPricePerSquareMeter: 3600, salesCount: 10 },
					history: [],
					houses: undefined,
					year: 2024,
				}),
			),
		).toBeCloseTo(5, 5);
	});

	test("should weigh each market by its number of sales", () => {
		const result = createRents().getGrossYield(
			new RealEstatePrices({
				apartments: { medianPricePerSquareMeter: 3600, salesCount: 3 },
				history: [],
				houses: { medianPricePerSquareMeter: 4000, salesCount: 1 },
				year: 2024,
			}),
		);

		// Apartments yield 5 %, houses 3 %: (5 * 3 + 3 * 1) / 4.
		expect(result).toBeCloseTo(4.5, 5);
	});

	test("should ignore markets lacking a rent or a price", () => {
		expect(
			createRents({ apartments: undefined }).getGrossYield(
				new RealEstatePrices({
					apartments: { medianPricePerSquareMeter: 3600, salesCount: 5 },
					history: [],
					houses: { medianPricePerSquareMeter: 4000, salesCount: undefined },
					year: 2024,
				}),
			),
		).toBeCloseTo(3, 5);
	});

	test("should return nothing without any comparable market", () => {
		expect(
			createRents({ houses: undefined }).getGrossYield(
				new RealEstatePrices({
					apartments: undefined,
					history: [],
					houses: undefined,
					year: 2024,
				}),
			),
		).toBeUndefined();
	});
});
