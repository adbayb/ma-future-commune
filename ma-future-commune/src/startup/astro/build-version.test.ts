import { describe, expect, test } from "vitest";
import { resolveBuildVersion, toShortHash } from "./build-version";

describe("build version", () => {
	test("should prefer the CI commit", () => {
		expect(
			resolveBuildVersion({ GITHUB_SHA: "abc123" }, () => {
				return "local";
			}),
		).toBe("abc123");
	});

	test("should fall back to the local commit", () => {
		expect(
			resolveBuildVersion({}, () => {
				return "def456\n";
			}),
		).toBe("def456");
	});

	test("should be unknown when git is unavailable", () => {
		expect(
			resolveBuildVersion({ GITHUB_SHA: " " }, () => {
				throw new Error("not a git repository");
			}),
		).toBe("unknown");
	});

	test("should shorten a commit hash to 7 characters", () => {
		expect(toShortHash("0a7b30daa4d08ae86acc22849819588de45fa8df")).toBe("0a7b30d");
	});

	test("should keep an unknown version as is", () => {
		expect(toShortHash("unknown")).toBe("unknown");
	});
});
