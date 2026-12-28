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

const toPascalCase = (value: string): string => {
	return value
		.split("-")
		.map((part) => {
			return `${part.charAt(0).toUpperCase()}${part.slice(1)}`;
		})
		.join("");
};

const toKebabCase = (value: string): string => {
	return value.replaceAll(/([a-z0-9])([A-Z])/gu, "$1-$2").toLowerCase();
};

const getExportedClass = (source: string): string | undefined => {
	return /^export class (\w+)/mu.exec(source)?.[1];
};

const getExportedType = (source: string): string | undefined => {
	return /^export type (\w+)/mu.exec(source)?.[1];
};

const getDomainNamingViolation = (file: string, source: string): string[] => {
	const role = file.slice("hexagon/domain/".length).replace(/\.ts$/u, "");
	const exportedClass = getExportedClass(source);
	const expected = toPascalCase(role);

	return exportedClass === expected
		? []
		: [`${file} must export ${expected} as its domain class`];
};

const getPortNamingViolation = (file: string, source: string): string[] => {
	const role = file.slice(file.lastIndexOf("/") + 1).replace(/\.ts$/u, "");
	const exportedType = getExportedType(source);
	const expected = `${toPascalCase(role)}Port`;

	return exportedType === expected ? [] : [`${file} must export ${expected}`];
};

const getUseCaseNamingViolation = (file: string, source: string): string[] => {
	const role = file.slice("hexagon/use-cases/".length).replace(/\.ts$/u, "");
	const exportedClass = getExportedClass(source);
	const expected = toPascalCase(role);
	const portName = `${expected}Port`;

	return exportedClass === expected && source.includes(`implements ${portName}`)
		? []
		: [`${file} must implement ${portName} as ${expected}`];
};

const getAdapterNamingViolation = (file: string, source: string): string[] => {
	const [, implementation = "", ...rest] = file.split("/");
	const basename = rest.at(-1)?.replace(/\.ts$/u, "");

	if (basename?.startsWith("fake-")) {
		const role = basename.slice("fake-".length);
		const exportedClass = getExportedClass(source);
		const expected = `Fake${toPascalCase(role)}Adapter`;

		return exportedClass === expected ? [] : [`${file} must export ${expected}`];
	}

	const adapter = /^export class (\w+) implements (\w+)Port/mu.exec(source);

	if (!adapter) {
		return [];
	}

	const [, className, portName] = adapter;

	if (className === undefined || portName === undefined) {
		return [];
	}

	const roleName = portName.replace(/Port$/u, "");
	const roleFile = toKebabCase(roleName);
	const implementationName = toPascalCase(implementation);
	const expectedClass = `${implementationName}${roleName}Adapter`;
	const expectedFile = `${implementation}-${roleFile}.ts`;

	return className === expectedClass && basename === `${implementation}-${roleFile}`
		? []
		: [`${file} must be named ${expectedFile} and export ${expectedClass}`];
};

const getNamingViolations = (file: string, source: string): readonly string[] => {
	if (file.startsWith("hexagon/domain/")) {
		return getDomainNamingViolation(file, source);
	}

	if (file.startsWith("hexagon/ports/driver/") || file.startsWith("hexagon/ports/driven/")) {
		return getPortNamingViolation(file, source);
	}

	if (file.startsWith("hexagon/use-cases/")) {
		return getUseCaseNamingViolation(file, source);
	}

	if (file.startsWith("adapters/")) {
		return getAdapterNamingViolation(file, source);
	}

	return [];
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

	test("should follow hexagonal component filenames and names", async () => {
		const files = await getProductionFiles();

		const violations = await Promise.all(
			files.map(async (file) => {
				return getNamingViolations(file, await readFile(resolve(root, file), "utf8"));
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
