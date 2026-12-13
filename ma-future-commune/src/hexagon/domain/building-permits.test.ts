import { describe, expect, test } from "vitest";
import {
	getAuthorisedDwellingsPerThousand,
	getAverageAuthorisedDwellings,
} from "./building-permits";
import type { BuildingPermits } from "./building-permits";

const permits: BuildingPermits = {
	years: [2023, 2024, 2025].map((year, index) => {
		return {
			authorisedCollectiveDwellings: 10,
			authorisedDwellings: 20 + index * 10,
			startedDwellings: 15,
			year,
		};
	}),
};

describe("building permits", () => {
	test("should average the authorised dwellings per year", () => {
		expect(getAverageAuthorisedDwellings(permits)).toBe(30);
		expect(getAverageAuthorisedDwellings({ years: [] })).toBeUndefined();
	});

	test("should relate the yearly average to a base count per 1,000", () => {
		expect(getAuthorisedDwellingsPerThousand(permits, 2000)).toBe(15);
		expect(getAuthorisedDwellingsPerThousand(permits, 0)).toBeUndefined();
		expect(getAuthorisedDwellingsPerThousand({ years: [] }, 2000)).toBeUndefined();
	});
});
