import { toPercentage } from "./percentage";

/**
 * Home-to-work commuting of the employed residents aged 15 or more (census definition), as head
 * counts. Modes and workplace locations are two independent breakdowns of the same population.
 */
export type Commuting = {
	/** Employed residents commuting by car, truck, or van. */
	readonly car: number;
	/** Employed residents commuting by bicycle. */
	readonly cycling: number;
	/** Employed residents in total (denominator of every share). */
	readonly employedResidents: number;
	/** Employed residents not commuting (working at home or without a fixed workplace). */
	readonly noTransport: number;
	/** Employed residents commuting by public transport. */
	readonly publicTransport: number;
	/** Employed residents commuting by motorised two-wheeler. */
	readonly twoWheelers: number;
	/** Employed residents commuting on foot. */
	readonly walking: number;
	/** Employed residents working in another region, or outside metropolitan France or abroad. */
	readonly workElsewhere: number;
	/** Employed residents working in the commune of residence. */
	readonly workInCity: number;
	/** Employed residents working in another commune of the department of residence. */
	readonly workInDepartment: number;
	/** Employed residents working in another department of the region of residence. */
	readonly workInRegion: number;
	/** Census year. */
	readonly year: number;
};

/**
 * Share of employed residents commuting by car.
 *
 * @param commuting - The commuting of a commune.
 * @returns The percentage with one decimal, or `undefined` without employed residents.
 */
export const getCarShare = (commuting: Commuting) => {
	return toPercentage(commuting.car, commuting.employedResidents);
};

/**
 * Share of employed residents commuting by public transport.
 *
 * @param commuting - The commuting of a commune.
 * @returns The percentage with one decimal, or `undefined` without employed residents.
 */
export const getPublicTransportShare = (commuting: Commuting) => {
	return toPercentage(commuting.publicTransport, commuting.employedResidents);
};

/**
 * Share of employed residents walking or cycling to work.
 *
 * @param commuting - The commuting of a commune.
 * @returns The percentage with one decimal, or `undefined` without employed residents.
 */
export const getActiveModesShare = (commuting: Commuting) => {
	return toPercentage(commuting.walking + commuting.cycling, commuting.employedResidents);
};

/**
 * Share of employed residents working in their own commune.
 *
 * @param commuting - The commuting of a commune.
 * @returns The percentage with one decimal, or `undefined` without employed residents.
 */
export const getLocalWorkShare = (commuting: Commuting) => {
	return toPercentage(commuting.workInCity, commuting.employedResidents);
};
