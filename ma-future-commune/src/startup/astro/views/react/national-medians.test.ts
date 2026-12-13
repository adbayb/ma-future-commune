import { describe, expect, test } from "vitest";
import { compareWithMedian, getFacilityComparison } from "./national-medians";

const format = (value: number) => {
	return `${value} %`;
};

describe("a zero median", () => {
	test("should not be compared with", () => {
		expect(
			compareWithMedian({
				difference: "relative",
				format,
				median: 0,
				reading: "bad",
				value: 3,
			}),
		).toBeUndefined();
	});
});

describe(getFacilityComparison, () => {
	test("should not compare facilities that a commune has or not whatever its population", () => {
		expect(
			getFacilityComparison("hospital", 1, 50_000, { "facility.hospital": 1 }),
		).toBeUndefined();

		expect(getFacilityComparison("bakery", 5, 10_000, { "facility.bakery": 10 })?.tone).toBe(
			"neutral",
		);
	});
});

describe(compareWithMedian, () => {
	test("should judge a value against the median according to its reading", () => {
		expect(
			compareWithMedian({
				difference: "points",
				format,
				median: 8,
				reading: "bad",
				value: 12,
			}),
		).toStrictEqual({ gap: "+4 pt · défavorable", median: "8 %", tone: "unfavorable" });

		expect(
			compareWithMedian({
				difference: "points",
				format,
				median: 8,
				reading: "bad",
				value: 5,
			})?.tone,
		).toBe("favorable");
	});

	test("should only describe a value that is neither good nor bad", () => {
		expect(
			compareWithMedian({
				difference: "relative",
				format,
				median: 2000,
				reading: ["plus cher", "moins cher"],
				value: 3000,
			}),
		).toStrictEqual({ gap: "+50 % · plus cher", median: "2000 %", tone: "neutral" });
	});

	test("should call a value close to the median equal, and ignore a missing one", () => {
		expect(
			compareWithMedian({
				difference: "points",
				format,
				median: 100,
				reading: "good",
				value: 100.2,
			})?.gap,
		).toBe("proche de la médiane");

		expect(
			compareWithMedian({
				difference: "points",
				format,
				median: undefined,
				reading: "good",
				value: 1,
			}),
		).toBeUndefined();
	});
});
