import { describe, expect, test } from "vitest";
import { Commuting } from "./commuting";

const PROPERTIES = {
	car: 62_164,
	cycling: 21_832,
	employedResidents: 151_064,
	noTransport: 6187,
	publicTransport: 43_298,
	twoWheelers: 2585,
	walking: 14_998,
	workElsewhere: 5507,
	workInCity: 103_598,
	workInDepartment: 38_432,
	workInRegion: 3527,
	year: 2023,
};

const COMMUTING = new Commuting(PROPERTIES);

describe("commuting", () => {
	test("should compute the shares of the employed residents", () => {
		expect(COMMUTING.getCarShare()).toBe(41.2);
		expect(COMMUTING.getPublicTransportShare()).toBe(28.7);
		expect(COMMUTING.getActiveModesShare()).toBe(24.4);
		expect(COMMUTING.getLocalWorkShare()).toBe(68.6);
	});

	test("should return nothing without employed residents", () => {
		expect(
			new Commuting({ ...PROPERTIES, employedResidents: 0 }).getCarShare(),
		).toBeUndefined();
	});
});
