import { toPercentage } from "./percentage";

export type LandCover = {
	/** Hectares of agricultural areas (arable land, permanent crops, pastures). */
	readonly agriculturalHectares: number;
	/**
	 * Hectares of artificialised areas (urban fabric, industrial and transport sites, mines, green
	 * urban areas).
	 */
	readonly artificialisedHectares: number;
	/**
	 * Natural, agricultural and forest areas turned into built or artificialised areas over the
	 * consumption period, when published.
	 */
	readonly consumption?: {
		/** First calendar year of the consumption period. */
		readonly firstYear: number;
		/** Hectares consumed over the whole period. */
		readonly hectares: number;
		/** Last calendar year of the consumption period. */
		readonly lastYear: number;
	};
	/** Hectares of forests, scrub, open spaces and wetlands. */
	readonly naturalHectares: number;
	/** Hectares of surface water (watercourses, water bodies). */
	readonly waterHectares: number;
	/** Year of the land cover survey (Corine Land Cover vintage). */
	readonly year: number;
};

const getTotalHectares = (landCover: LandCover) => {
	return (
		landCover.agriculturalHectares +
		landCover.artificialisedHectares +
		landCover.naturalHectares +
		landCover.waterHectares
	);
};

/**
 * @param landCover - The land cover of a commune.
 * @returns The percentage of the territory by land use, or `undefined` for an empty territory.
 */
export const getLandUseShares = (landCover: LandCover) => {
	const total = getTotalHectares(landCover);
	const artificialised = toPercentage(landCover.artificialisedHectares, total);

	if (artificialised === undefined) {
		return undefined;
	}

	return {
		agricultural: toPercentage(landCover.agriculturalHectares, total) ?? 0,
		artificialised,
		natural: toPercentage(landCover.naturalHectares, total) ?? 0,
		water: toPercentage(landCover.waterHectares, total) ?? 0,
	};
};

/**
 * @param landCover - The land cover of a commune.
 * @returns The percentage of the territory consumed over the consumption period, or `undefined`
 *   when it is unknown.
 */
export const getConsumedShare = (landCover: LandCover) => {
	if (landCover.consumption === undefined) {
		return undefined;
	}

	return toPercentage(landCover.consumption.hectares, getTotalHectares(landCover));
};
