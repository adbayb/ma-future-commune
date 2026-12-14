import { describe, expect, test } from "vitest";
import { EnergyPerformance } from "./energy-performance";

const performance = new EnergyPerformance({
	dwellingsByClass: { A: 10, B: 10, C: 30, D: 30, E: 10, F: 6, G: 4 },
	year: 2026,
});

describe("energy performance", () => {
	test("should count the diagnostics of all classes", () => {
		expect(performance.getDiagnosticCount()).toBe(100);
	});

	test("should compute the share of F and G homes", () => {
		expect(performance.getThermalSieveShare()).toBe(10);
	});

	test("should have no share without diagnostics", () => {
		expect(
			new EnergyPerformance({
				dwellingsByClass: { A: 0, B: 0, C: 0, D: 0, E: 0, F: 0, G: 0 },
				year: 2026,
			}).getThermalSieveShare(),
		).toBeUndefined();
	});
});
