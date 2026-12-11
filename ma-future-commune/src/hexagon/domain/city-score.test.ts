import { describe, expect, test } from "vitest";
import { benchmarkCities } from "./city-score";
import type { ScoreInput } from "./city-score";

const city = (index: number): ScoreInput => {
	return {
		burglary: { value: index, year: 2025 },
		childcare: { value: index, year: 2025 },
		code: String(index),
		dentists: { value: index, year: 2025 },
		disasters: { value: index, year: 0 },
		doctors: { value: index, year: 2025 },
		fibre: { value: 100 - index, year: 2025 },
		hazards: { value: index, year: 0 },
		pharmacies: { value: index, year: 2025 },
		population: 1000,
		schools: { value: index, year: 0 },
		stations: { value: index, year: 2025 },
		supermarkets: { value: index, year: 2025 },
		tax: { value: index, year: 2025 },
		unemployment: { value: index, year: 2021 },
	};
};

const cities = (count = 10) => {
	return Array.from({ length: count }, (_, index) => {
		return city(index);
	});
};

describe(benchmarkCities, () => {
	test("should weight costs and risks above facilities", () => {
		const results = benchmarkCities(cities());

		expect(results.get("0")).toStrictEqual({
			burglaryComparison: { median: 4.5, peerCount: 10 },
			score: 99,
			scoreCoverage: 100,
			taxComparison: { median: 4.5, peerCount: 10 },
		});

		// City 9 is the mirror image of city 0: the worst of ten communes still keeps a visible score.
		expect(results.get("9")?.score).toBe(52);
	});

	test("should rescale the weights when an indicator is missing", () => {
		const results = benchmarkCities([...cities(), { ...city(10), burglary: undefined }]);

		expect(results.get("10")).toMatchObject({ scoreCoverage: 80 });
		expect(results.get("10")?.burglaryComparison).toBeUndefined();
		expect(results.get("10")?.score).toBeDefined();
	});

	test("should not produce a score when too little weight is available", () => {
		const results = benchmarkCities([
			...cities(),
			{
				...city(10),
				burglary: undefined,
				childcare: undefined,
				dentists: undefined,
				doctors: undefined,
				pharmacies: undefined,
				schools: undefined,
				stations: undefined,
				supermarkets: undefined,
				tax: undefined,
			},
			{
				...city(11),
				burglary: { value: 1, year: 2024 },
				tax: { value: 1, year: 2024 },
				unemployment: undefined,
			},
		]);

		expect(results.get("10")?.score).toBeUndefined();
		expect(results.get("10")?.scoreCoverage).toBe(23);
		expect(results.get("11")?.scoreCoverage).toBe(50);
		expect(results.get("11")?.score).toBeUndefined();
	});

	test("should rank facilities among communes of the same size", () => {
		const villages = cities().map((input) => {
			return Object.assign(input, { population: 100 });
		});

		const town: ScoreInput = {
			burglary: undefined,
			childcare: undefined,
			code: "town",
			dentists: undefined,
			disasters: undefined,
			doctors: { value: 1000, year: 2025 },
			fibre: undefined,
			hazards: undefined,
			pharmacies: undefined,
			population: 20_000,
			schools: undefined,
			stations: undefined,
			supermarkets: undefined,
			tax: undefined,
			unemployment: undefined,
		};

		const withoutTown = benchmarkCities(villages).get("0")?.score;
		const withTown = benchmarkCities([...villages, town]).get("0")?.score;

		expect(withTown).toBe(withoutTown);
	});

	test("should rank tied values within their year and ignore non-finite observations", () => {
		const tied = [1, 1, 1, 2, 2, 2, 2, 3, 3, 3].map((value, index) => {
			return Object.assign(city(index), {
				tax: {
					value,
					year: 2025,
				},
			});
		});

		const results = benchmarkCities([
			...tied,
			{ ...city(10), tax: { value: Number.NaN, year: 2025 } },
			{ ...city(11), tax: { value: 100, year: 2024 } },
		]);

		expect(results.get("3")?.taxComparison).toStrictEqual({ median: 2, peerCount: 10 });
		expect(results.get("10")?.taxComparison).toBeUndefined();
		expect(results.get("11")?.taxComparison).toBeUndefined();
	});
});
