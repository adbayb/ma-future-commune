import { toPercentage } from "./percentage";

/**
 * Energy performance diagnostics (DPE) of existing homes in a commune, since July 2021.
 *
 * Counts are diagnostics carried out (at sale, rental or voluntarily), not the whole housing stock:
 * they under-represent homes that were never put on the market and are biased towards recently
 * traded or rented homes.
 */
export type EnergyPerformance = {
	/** Number of diagnostics per energy class, from A (most efficient) to G (least efficient). */
	readonly dwellingsByClass: Readonly<Record<"A" | "B" | "C" | "D" | "E" | "F" | "G", number>>;
	/** Year of the most recent diagnostic in the source (the data covers diagnostics since 2021). */
	readonly year: number;
};

/**
 * @param performance - The energy performance of a commune.
 * @returns The number of diagnostics, all classes included.
 */
export const getDiagnosticCount = (performance: EnergyPerformance) => {
	return Object.values(performance.dwellingsByClass).reduce((sum, count) => {
		return sum + count;
	}, 0);
};

/**
 * @param performance - The energy performance of a commune.
 * @returns The percentage of diagnosed homes in class F or G ("passoires thermiques"), or
 *   `undefined` without diagnostics.
 */
export const getThermalSieveShare = (performance: EnergyPerformance) => {
	const { F, G } = performance.dwellingsByClass;

	return toPercentage(F + G, getDiagnosticCount(performance));
};
