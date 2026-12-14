import { describe, expect, test } from "vitest";
import { AgeStructure } from "./age-structure";

const properties = {
	from15to24: 100,
	from25to39: 200,
	from40to54: 150,
	from55to64: 100,
	from65to79: 120,
	from80: 30,
	under15: 300,
	under20: 370,
	year: 2023,
};

describe(AgeStructure, () => {
	test("should share the population between the age groups", () => {
		expect(new AgeStructure(properties).getProfile()).toStrictEqual({
			from15to24Share: 10,
			from25to39Share: 20,
			from40to54Share: 15,
			from55to64Share: 10,
			from65to79Share: 12,
			from80Share: 3,
			seniorShare: 15,
			under15Share: 30,
			under20Share: 37,
			youthIndex: 247,
		});
	});

	test("should leave the youth index out without any senior", () => {
		expect(
			new AgeStructure({ ...properties, from65to79: 0, from80: 0 }).getProfile()?.youthIndex,
		).toBeUndefined();
	});

	test("should ignore an empty population", () => {
		expect(
			new AgeStructure({
				...properties,
				from15to24: 0,
				from25to39: 0,
				from40to54: 0,
				from55to64: 0,
				from65to79: 0,
				from80: 0,
				under15: 0,
			}).getProfile(),
		).toBeUndefined();
	});
});
