import { describe, expect, test } from "vitest";
import { getCityHref, toHref } from "./format";

describe(toHref, () => {
	test.each([
		["/ma-future-commune", "villes/", "/ma-future-commune/villes/"],
		["/ma-future-commune/", "/villes/", "/ma-future-commune/villes/"],
		["/", "", "/"],
	])("should join %s and %s", (baseUrl, path, expected) => {
		expect(toHref(baseUrl, path)).toBe(expected);
	});
});

describe(getCityHref, () => {
	test("should link to the commune page under the base path", () => {
		expect(getCityHref("/ma-future-commune/", "nantes-44109")).toBe(
			"/ma-future-commune/ville/nantes-44109/",
		);
	});
});
