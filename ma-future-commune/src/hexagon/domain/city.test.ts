import { describe, expect, test } from "vitest";
import { City } from "./city";

const createCity = (name: string, code: string) => {
	return new City({
		name,
		areaKm2: undefined,
		center: undefined,
		code,
		department: { name: "Département", code: "00" },
		intercommunality: undefined,
		population: 1000,
		postalCodes: [],
		region: undefined,
	});
};

describe("getSlug", () => {
	test.each([
		["Saint-Étienne", "42218", "saint-etienne-42218"],
		["L'Haÿ-les-Roses", "94038", "l-hay-les-roses-94038"],
		["Œuilly", "02566", "oeuilly-02566"],
		["Ajaccio", "2A004", "ajaccio-2a004"],
	])("should turn %s into an ASCII slug", (name, code, expected) => {
		expect(createCity(name, code).getSlug()).toBe(expected);
	});
});
