import { readdir, readFile } from "node:fs/promises";
import { dirname, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, test } from "vitest";

const root = fileURLToPath(new URL(".", import.meta.url));
const testFilePattern = /(?:\.test|\.contract)\.[jt]sx?$/u;
const sourceFilePattern = /\.(?:[jt]sx?|astro)$/u;

const withoutExtension = (path: string): string => {
	return path.replace(/\.[^.]+$/u, "");
};

const toSourcePath = (file: string, specifier: string): string => {
	if (!specifier.startsWith(".")) {
		return specifier;
	}

	const resolved = resolve(root, dirname(file), specifier);

	return withoutExtension(relative(root, resolved).split(sep).join("/"));
};

const getImports = (source: string): readonly string[] => {
	const imports: string[] = [];

	const patterns = [
		/\b(?:import|export)\s+(?:[^"'`]*?\s+from\s*)?["']([^"']+)["']/gu,
		/\bimport\s*\(\s*["']([^"']+)["']\s*\)/gu,
		/\brequire\s*\(\s*["']([^"']+)["']\s*\)/gu,
	];

	for (const pattern of patterns) {
		for (const match of source.matchAll(pattern)) {
			if (match[1] !== undefined) {
				imports.push(match[1]);
			}
		}
	}

	return [...new Set(imports)];
};

const getViolations = (file: string, source: string): readonly string[] => {
	const violations: string[] = [];

	if (file === "hexagon/index.ts" && /\bimport\s/u.test(source)) {
		violations.push("hexagon/index.ts must contain re-exports only");
	}

	for (const specifier of getImports(source)) {
		if (!specifier.startsWith(".")) {
			if (file.startsWith("hexagon/")) {
				violations.push(`${file} must not import framework or I/O package ${specifier}`);
			}

			continue;
		}

		const target = toSourcePath(file, specifier);

		if (file.startsWith("hexagon/") && !target.startsWith("hexagon/")) {
			violations.push(`${file} must not leave the hexagon with ${specifier}`);
		}

		if (file.startsWith("adapters/")) {
			if (
				target === "hexagon" ||
				target.startsWith("hexagon/") ||
				target.startsWith("adapters/")
			) {
				continue;
			}

			violations.push(`${file} must not leave the adapter boundary with ${specifier}`);
		}
	}

	return violations;
};

const getProductionFiles = async (): Promise<readonly string[]> => {
	const files = await readdir(root, { recursive: true });

	return files
		.filter((file) => {
			return sourceFilePattern.test(file) && !testFilePattern.test(file);
		})
		.map((file) => {
			return file.split(sep).join("/");
		});
};

describe("architecture boundaries", () => {
	test("should respect the hexagon and adapter boundaries", async () => {
		const files = await getProductionFiles();

		const violations = await Promise.all(
			files.map(async (file) => {
				return getViolations(file, await readFile(resolve(root, file), "utf8"));
			}),
		);

		expect(violations.flat()).toStrictEqual([]);
	});

	test("should keep the hexagon barrel re-export-only", () => {
		expect(
			getViolations(
				"hexagon/index.ts",
				'import { City } from "./domain/city";\nexport { City } from "./domain/city";',
			),
		).toStrictEqual(["hexagon/index.ts must contain re-exports only"]);
	});
});
