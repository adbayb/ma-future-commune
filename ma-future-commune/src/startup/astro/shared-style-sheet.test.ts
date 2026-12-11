import { describe, expect, test } from "vitest";
import { prefixFontUrls } from "./shared-style-sheet";

describe(prefixFontUrls, () => {
	test("should prefix design system fonts with the base path", () => {
		expect(
			prefixFontUrls(
				'@font-face{src:url("InterTightVariable.woff2")}a{background:url(other.png)}',
				"/base/",
			),
		).toBe('@font-face{src:url("/base/InterTightVariable.woff2")}a{background:url(other.png)}');
	});
});
