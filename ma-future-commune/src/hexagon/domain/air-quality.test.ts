import { describe, expect, test } from "vitest";
import type { AirQuality } from "./air-quality";
import { getBadAirDaysShare, getGoodAirDaysShare } from "./air-quality";

const airQuality: AirQuality = {
	badDays: 26,
	goodDays: 239,
	meanIndex: 2.41,
	observedDays: 361,
	year: 2025,
};

describe("air quality shares", () => {
	test("should compute the shares of good and bad days", () => {
		expect(getGoodAirDaysShare(airQuality)).toBe(66.2);
		expect(getBadAirDaysShare(airQuality)).toBe(7.2);
	});

	test("should return undefined without observed days", () => {
		expect(getGoodAirDaysShare({ ...airQuality, observedDays: 0 })).toBeUndefined();
	});
});
