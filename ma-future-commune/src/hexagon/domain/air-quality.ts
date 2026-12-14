import { toPercentage } from "./to-percentage";

/**
 * Daily ATMO air quality index of a commune over a calendar year (1 good, 2 average, 3 degraded, 4
 * bad, 5 very bad, 6 extremely bad). Only communes covered by a regional air quality observatory
 * (AASQA) with enough observed days are available.
 */
export class AirQuality {
	/** Days with a "bad" or worse index (4 or more). */
	public readonly badDays: number;

	/** Days with a "good" or "average" index (2 or less). */
	public readonly goodDays: number;

	/** Mean daily index, from 1 (best) to 6 (worst), with two decimals. */
	public readonly meanIndex: number;

	/** Days with a published index in `year`. */
	public readonly observedDays: number;

	/** Calendar year the days belong to. */
	public readonly year: number;

	public constructor(
		properties: Pick<
			AirQuality,
			"badDays" | "goodDays" | "meanIndex" | "observedDays" | "year"
		>,
	) {
		this.badDays = properties.badDays;
		this.goodDays = properties.goodDays;
		this.meanIndex = properties.meanIndex;
		this.observedDays = properties.observedDays;
		this.year = properties.year;
	}

	/** @returns The percentage of observed days with a "bad" or worse index, or `undefined`. */
	public getBadDaysShare() {
		return toPercentage(this.badDays, this.observedDays);
	}

	/** @returns The percentage of observed days with a "good" or "average" index, or `undefined`. */
	public getGoodDaysShare() {
		return toPercentage(this.goodDays, this.observedDays);
	}
}
