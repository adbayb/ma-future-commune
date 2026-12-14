import { describe, expect, test } from "vitest";
import { AirQuality } from "./air-quality";

const properties = {
	badDays: 26,
	goodDays: 239,
	meanIndex: 2.41,
	observedDays: 361,
	year: 2025,
};

describe("air quality shares", () => {
	test("should compute the shares of good and bad days", () => {
		const airQuality = new AirQuality(properties);

		expect(airQuality.getGoodDaysShare()).toBe(66.2);
		expect(airQuality.getBadDaysShare()).toBe(7.2);
	});

	test("should return undefined without observed days", () => {
		expect(
			new AirQuality({ ...properties, observedDays: 0 }).getGoodDaysShare(),
		).toBeUndefined();
	});
});
