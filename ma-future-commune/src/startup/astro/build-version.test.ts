import { describe, expect, test } from "vitest";
import { resolveBuildVersion } from "./build-version";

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
});
