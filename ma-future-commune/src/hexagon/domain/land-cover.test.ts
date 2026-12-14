import { describe, expect, test } from "vitest";
import { LandCover } from "./land-cover";

const PROPERTIES = {
	agriculturalHectares: 300,
	artificialisedHectares: 100,
	consumption: { firstYear: 2014, hectares: 5, lastYear: 2024 },
	naturalHectares: 550,
	waterHectares: 50,
	year: 2018,
};

const LAND_COVER = new LandCover(PROPERTIES);

describe("land cover", () => {
	test("should return the share of each land use", () => {
		expect(LAND_COVER.getLandUseShares()).toStrictEqual({
			agricultural: 30,
			artificialised: 10,
			natural: 55,
			water: 5,
		});
	});

	test("should return undefined land use shares for an empty territory", () => {
		expect(
			new LandCover({
				...PROPERTIES,
				agriculturalHectares: 0,
				artificialisedHectares: 0,
				naturalHectares: 0,
				waterHectares: 0,
			}).getLandUseShares(),
		).toBeUndefined();
	});

	test("should return the consumed share of the territory", () => {
		expect(LAND_COVER.getConsumedShare()).toBe(0.5);
	});

	test("should return undefined consumed share without consumption data", () => {
		const { consumption: _consumption, ...withoutConsumption } = PROPERTIES;

		expect(new LandCover(withoutConsumption).getConsumedShare()).toBeUndefined();
	});
});
