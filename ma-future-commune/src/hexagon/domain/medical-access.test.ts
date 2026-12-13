import { describe, expect, test } from "vitest";
import { isMedicalDesert } from "./medical-access";

describe(isMedicalDesert, () => {
	test.each([
		[1.953, true],
		[2.499, true],
		[2.5, false],
		[5.132, false],
	])("should classify an APL of %s as desert: %s", (apl, expected) => {
		expect(isMedicalDesert({ apl, aplUnder65: apl, year: 2024 })).toBe(expected);
	});
});
