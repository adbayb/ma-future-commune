import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, test } from "vitest";

const DOMAIN_DIRECTORY = fileURLToPath(new URL(".", import.meta.url));

const files = readdirSync(DOMAIN_DIRECTORY).filter((file) => {
	return file.endsWith(".ts") && !file.endsWith(".test.ts");
});

describe("domain files", () => {
	test.each(files)("should export exactly one class and nothing else from %s", (file) => {
		const exports = readFileSync(join(DOMAIN_DIRECTORY, file), "utf8")
			.split("\n")
			.filter((line) => {
				return /^export\b/u.test(line);
			});

		expect(exports).toHaveLength(1);
		expect(exports[0]).toMatch(/^export class \w+/u);
	});
});
