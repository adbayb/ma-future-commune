import { describe, expect, test } from "vitest";
import type { AircraftNoise } from "./aircraft-noise";
import { getAircraftNoiseLevel } from "./aircraft-noise";

const toNoise = (zone: AircraftNoise["zone"]): AircraftNoise => {
	return { airports: ["AGEN LA GARENNE"], exposedAreaPercentage: 10, year: 2020, zone };
};

describe(getAircraftNoiseLevel, () => {
	test("should rank the strongest zones highest", () => {
		expect(getAircraftNoiseLevel(toNoise("A"))).toBe(3);
		expect(getAircraftNoiseLevel(toNoise("B"))).toBe(2);
	});

	test("should group the moderate and low zones", () => {
		expect(getAircraftNoiseLevel(toNoise("C"))).toBe(1);
		expect(getAircraftNoiseLevel(toNoise("D"))).toBe(1);
	});
});
