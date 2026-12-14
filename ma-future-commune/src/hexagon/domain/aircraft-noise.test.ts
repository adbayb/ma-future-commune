import { describe, expect, test } from "vitest";
import { AircraftNoise } from "./aircraft-noise";

const toNoise = (zone: AircraftNoise["zone"]) => {
	return new AircraftNoise({
		airports: ["AGEN LA GARENNE"],
		exposedAreaPercentage: 10,
		year: 2020,
		zone,
	});
};

describe(AircraftNoise, () => {
	test("should rank the strongest zones highest", () => {
		expect(toNoise("A").getLevel()).toBe(3);
		expect(toNoise("B").getLevel()).toBe(2);
	});

	test("should group the moderate and low zones", () => {
		expect(toNoise("C").getLevel()).toBe(1);
		expect(toNoise("D").getLevel()).toBe(1);
	});
});
