import { describe, expect, test } from "vitest";
import { BuildingPermits } from "./building-permits";

const permits = new BuildingPermits({
	years: [2023, 2024, 2025].map((year, index) => {
		return {
			authorisedCollectiveDwellings: 10,
			authorisedDwellings: 20 + index * 10,
			startedDwellings: 15,
			year,
		};
	}),
});

const emptyPermits = new BuildingPermits({ years: [] });

describe("building permits", () => {
	test("should average the authorised dwellings per year", () => {
		expect(permits.getAverageAuthorisedDwellings()).toBe(30);
		expect(emptyPermits.getAverageAuthorisedDwellings()).toBeUndefined();
	});

	test("should relate the yearly average to a base count per 1,000", () => {
		expect(permits.getAuthorisedDwellingsPerThousand(2000)).toBe(15);
		expect(permits.getAuthorisedDwellingsPerThousand(0)).toBeUndefined();
		expect(emptyPermits.getAuthorisedDwellingsPerThousand(2000)).toBeUndefined();
	});
});
