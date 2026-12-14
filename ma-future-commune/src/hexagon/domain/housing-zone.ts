/** Market tension of each zone, from 0 (zone C) to 4 (zone A bis). */
const TENSION = { A: 3, Abis: 4, B1: 2, B2: 1, C: 0 } as const;

/**
 * Zoning ABC of housing market tension, from A bis (most tense) to C: it sets the ceilings of the
 * zero-rate loan (prêt à taux zéro) and of rent-control schemes.
 */
export class HousingZone {
	public readonly code: "A" | "Abis" | "B1" | "B2" | "C";

	public constructor(properties: Pick<HousingZone, "code">) {
		this.code = properties.code;
	}

	/** @returns The market tension, from 0 (zone C) to 4 (zone A bis). */
	public getTension() {
		return TENSION[this.code];
	}
}
