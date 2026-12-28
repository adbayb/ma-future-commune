import { describe, expect, test } from "vitest";
import { toSearchIndex, toSearchOptions } from "./search-index";

const city = (name: string, population: number, slug: string) => {
	return {
		name,
		code: slug,
		department: { name: "Paris", code: "75" },
		population,
		postalCodes: [],
		slug,
	};
};

describe("search index", () => {
	test("should list the largest communes first and label them with their department", () => {
		const index = toSearchIndex([
			city("Alpha", 10, "alpha-1"),
			city("Beta", 300, "beta-2"),
			city("Gamma", 10, "gamma-3"),
		]);

		expect(index).toStrictEqual([
			["Beta (75)", "beta-2"],
			["Alpha (75)", "alpha-1"],
			["Gamma (75)", "gamma-3"],
		]);
	});

	test("should point options to the commune pages", () => {
		expect(toSearchOptions([["Beta (75)", "beta-2"]], "/ma-future-commune")).toStrictEqual([
			{ label: "Beta (75)", value: "/ma-future-commune/ville/beta-2/" },
		]);
	});
});
