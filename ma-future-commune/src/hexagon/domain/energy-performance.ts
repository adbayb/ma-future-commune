import { toPercentage } from "./to-percentage";

/**
 * Energy performance diagnostics (DPE) of existing homes in a commune, since July 2021.
 *
 * Counts are diagnostics carried out (at sale, rental or voluntarily), not the whole housing stock:
 * they under-represent homes that were never put on the market and are biased towards recently
 * traded or rented homes.
 */
export class EnergyPerformance {
	/** Number of diagnostics per energy class, from A (most efficient) to G (least efficient). */
	public readonly dwellingsByClass: Readonly<
		Record<"A" | "B" | "C" | "D" | "E" | "F" | "G", number>
	>;

	/** Year of the most recent diagnostic in the source (the data covers diagnostics since 2021). */
	public readonly year: number;

	public constructor(properties: Pick<EnergyPerformance, "dwellingsByClass" | "year">) {
		this.dwellingsByClass = properties.dwellingsByClass;
		this.year = properties.year;
	}

	/** @returns The number of diagnostics, all classes included. */
	public getDiagnosticCount() {
		return Object.values(this.dwellingsByClass).reduce((sum, count) => {
			return sum + count;
		}, 0);
	}

	/**
	 * @returns The percentage of diagnosed homes in class F or G ("passoires thermiques"), or
	 *   `undefined` without diagnostics.
	 */
	public getThermalSieveShare() {
		const { F, G } = this.dwellingsByClass;

		return toPercentage(F + G, this.getDiagnosticCount());
	}
}
