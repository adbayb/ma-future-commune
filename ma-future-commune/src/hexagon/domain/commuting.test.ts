import { describe, expect, test } from "vitest";
import type { Commuting } from "./commuting";
import {
	getActiveModesShare,
	getCarShare,
	getLocalWorkShare,
	getPublicTransportShare,
} from "./commuting";

const COMMUTING: Commuting = {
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

describe("commuting", () => {
	test("should compute the shares of the employed residents", () => {
		expect(getCarShare(COMMUTING)).toBe(41.2);
		expect(getPublicTransportShare(COMMUTING)).toBe(28.7);
		expect(getActiveModesShare(COMMUTING)).toBe(24.4);
		expect(getLocalWorkShare(COMMUTING)).toBe(68.6);
	});

	test("should return nothing without employed residents", () => {
		expect(getCarShare({ ...COMMUTING, employedResidents: 0 })).toBeUndefined();
	});
});
