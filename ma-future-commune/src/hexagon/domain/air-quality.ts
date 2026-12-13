import { toPercentage } from "./percentage";

/**
 * Daily ATMO air quality index of a commune over a calendar year (1 good, 2 average, 3 degraded, 4
 * bad, 5 very bad, 6 extremely bad). Only communes covered by a regional air quality observatory
 * (AASQA) with enough observed days are available.
 */
export type AirQuality = {
	/** Days with a "bad" or worse index (4 or more). */
	readonly badDays: number;
	/** Days with a "good" or "average" index (2 or less). */
	readonly goodDays: number;
	/** Mean daily index, from 1 (best) to 6 (worst), with two decimals. */
	readonly meanIndex: number;
	/** Days with a published index in `year`. */
	readonly observedDays: number;
	/** Calendar year the days belong to. */
	readonly year: number;
};

/**
 * @param airQuality - The air quality of a commune.
 * @returns The percentage of observed days with a "good" or "average" index, or `undefined`.
 */
export const getGoodAirDaysShare = (airQuality: AirQuality) => {
	return toPercentage(airQuality.goodDays, airQuality.observedDays);
};

/**
 * @param airQuality - The air quality of a commune.
 * @returns The percentage of observed days with a "bad" or worse index, or `undefined`.
 */
export const getBadAirDaysShare = (airQuality: AirQuality) => {
	return toPercentage(airQuality.badDays, airQuality.observedDays);
};
