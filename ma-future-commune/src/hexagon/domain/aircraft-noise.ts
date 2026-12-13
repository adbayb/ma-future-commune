/**
 * Exposure of a commune to the noise of an airport, from its noise exposure plan (PEB: plan
 * d'exposition au bruit). The data dates from 2020 and some plans have been revised since: a
 * commune without this record is not known to be exposed, which is not a guarantee.
 */
export type AircraftNoise = {
	/** Names of the airports whose plan covers part of the commune. */
	readonly airports: readonly string[];
	/**
	 * Estimated share (0 to 100, rounded) of the commune area inside the strongest zone, from a
	 * grid of sample points: a low value means only a corner of the commune is concerned.
	 */
	readonly exposedAreaPercentage: number;
	/** Year of the dataset the exposure comes from. */
	readonly year: number;
	/**
	 * Strongest noise zone overlapping the commune: `A` very strong, `B` strong, `C` moderate and
	 * `D` low. Housing is restricted in A and B, and in C under conditions.
	 */
	readonly zone: "A" | "B" | "C" | "D";
};

const NOISE_LEVELS: Readonly<Record<AircraftNoise["zone"], number>> = {
	A: 3,
	B: 2,
	C: 1,
	D: 1,
};

/**
 * @param noise - The aircraft noise exposure of a commune.
 * @returns The exposure level: 3 (zone A), 2 (zone B) or 1 (zone C or D).
 */
export const getAircraftNoiseLevel = (noise: AircraftNoise) => {
	return NOISE_LEVELS[noise.zone];
};
