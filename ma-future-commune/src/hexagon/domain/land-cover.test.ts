import { describe, expect, test } from "vitest";
import type { LandCover } from "./land-cover";
import { getConsumedShare, getLandUseShares } from "./land-cover";

const LAND_COVER: LandCover = {
	agriculturalHectares: 300,
	artificialisedHectares: 100,
	consumption: { firstYear: 2014, hectares: 5, lastYear: 2024 },
	naturalHectares: 550,
	waterHectares: 50,
	year: 2018,
};

describe(getLandUseShares, () => {
	test("should return the share of each land use", () => {
		expect(getLandUseShares(LAND_COVER)).toStrictEqual({
			agricultural: 30,
			artificialised: 10,
			natural: 55,
			water: 5,
		});
	});

	test("should return undefined for an empty territory", () => {
		expect(
			getLandUseShares({
				...LAND_COVER,
				agriculturalHectares: 0,
				artificialisedHectares: 0,
				naturalHectares: 0,
				waterHectares: 0,
			}),
		).toBeUndefined();
	});
});

describe(getConsumedShare, () => {
	test("should return the consumed share of the territory", () => {
		expect(getConsumedShare(LAND_COVER)).toBe(0.5);
	});

	test("should return undefined without consumption data", () => {
		const { consumption: _consumption, ...withoutConsumption } = LAND_COVER;

		expect(getConsumedShare(withoutConsumption)).toBeUndefined();
	});
});
