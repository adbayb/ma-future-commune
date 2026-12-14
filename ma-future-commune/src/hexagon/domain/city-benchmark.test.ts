import { describe, expect, test } from "vitest";
import { CityBenchmark } from "./city-benchmark";
import { CityScoreInput } from "./city-score-input";

type Fields = ConstructorParameters<typeof CityScoreInput>[0];

const compute = (inputs: readonly Fields[]) => {
	return CityBenchmark.compute(
		inputs.map((fields) => {
			return new CityScoreInput(fields);
		}),
	);
};

const city = (index: number): Fields => {
	return {
		aircraftNoise: { value: index, year: 0 },
		burglary: { value: index, year: 2025 },
		carShare: { value: index, year: 2025 },
		childcare: { value: index, year: 2025 },
		code: String(index),
		debtYears: { value: index, year: 2025 },
		dentists: { value: index, year: 2025 },
		disasters: { value: index, year: 0 },
		doctors: { value: index, year: 2025 },
		fibre: { value: 100 - index, year: 2025 },
		greenShare: { value: 100 - index, year: 2025 },
		grossYield: { value: 100 - index, year: 2025 },
		hazards: { value: index, year: 0 },
		hotDays: { value: index, year: 2025 },
		income: { value: 100 - index, year: 2021 },
		medicalAccess: { value: 100 - index, year: 2025 },
		newHomes: { value: 100 - index, year: 2025 },
		pharmacies: { value: index, year: 2025 },
		population: 1000,
		populationTrend: { value: 100 - index, year: 0 },
		poverty: { value: index, year: 2021 },
		price: { value: index, year: 2025 },
		rent: { value: index, year: 2025 },
		schools: { value: index, year: 0 },
		socialHousing: { value: index, year: 2021 },
		stations: { value: index, year: 2025 },
		sunshine: { value: 100 - index, year: 2025 },
		supermarkets: { value: index, year: 2025 },
		tax: { value: index, year: 2025 },
		tension: { value: 9 - index, year: 0 },
		thermalSieve: { value: index, year: 2025 },
		unemployment: { value: index, year: 2021 },
		vacancy: { value: index, year: 2021 },
	};
};

const empty = (code: string, population = 1000): Fields => {
	return {
		aircraftNoise: undefined,
		burglary: undefined,
		carShare: undefined,
		childcare: undefined,
		code,
		debtYears: undefined,
		dentists: undefined,
		disasters: undefined,
		doctors: undefined,
		fibre: undefined,
		greenShare: undefined,
		grossYield: undefined,
		hazards: undefined,
		hotDays: undefined,
		income: undefined,
		medicalAccess: undefined,
		newHomes: undefined,
		pharmacies: undefined,
		population,
		populationTrend: undefined,
		poverty: undefined,
		price: undefined,
		rent: undefined,
		schools: undefined,
		socialHousing: undefined,
		stations: undefined,
		sunshine: undefined,
		supermarkets: undefined,
		tax: undefined,
		tension: undefined,
		thermalSieve: undefined,
		unemployment: undefined,
		vacancy: undefined,
	};
};

const cities = (count = 10) => {
	return Array.from({ length: count }, (_, index) => {
		return city(index);
	});
};

describe(CityBenchmark, () => {
	test("should score each persona from its own weighting", () => {
		const results = compute(cities());

		expect(results.get("0")).toMatchObject({
			burglaryComparison: { median: 4.5, peerCount: 10 },
			scores: {
				buyer: { coverage: 100, score: 99 },
				investor: { coverage: 100, score: 99 },
				tenant: { coverage: 100, score: 99 },
			},
			taxComparison: { median: 4.5, peerCount: 10 },
		});

		// City 9 is the mirror image of city 0: the worst of ten communes still keeps a visible score.
		expect(results.get("9")?.scores.buyer.score).toBe(52);
	});

	test("should weigh a persona only by the indicators it cares about", () => {
		// Only the tax differs: it matters to the buyer and the investor but not to the tenant.
		const results = compute(
			cities().map((input) => {
				return Object.assign(city(0), {
					code: input.code,
					tax: input.tax,
				});
			}),
		);

		expect(results.get("0")?.scores.buyer.score).toBeGreaterThan(
			Number(results.get("9")?.scores.buyer.score),
		);

		expect(results.get("0")?.scores.tenant.score).toBe(results.get("9")?.scores.tenant.score);
	});

	test("should reward a higher gross yield for the investor and a lower rent for the tenant", () => {
		// Only the yield and the rent differ: the buyer ignores both.
		const results = compute(
			cities().map((input) => {
				return Object.assign(city(0), {
					code: input.code,
					grossYield: input.grossYield,
					rent: input.rent,
				});
			}),
		);

		expect(results.get("0")?.scores.investor.score).toBeGreaterThan(
			Number(results.get("9")?.scores.investor.score),
		);

		expect(results.get("0")?.scores.tenant.score).toBeGreaterThan(
			Number(results.get("9")?.scores.tenant.score),
		);

		expect(results.get("0")?.scores.buyer.score).toBe(results.get("9")?.scores.buyer.score);
	});

	test("should still score the investor of a commune without sale prices or income", () => {
		// Small communes have no sales, so no price or yield, and often no income or poverty rate.
		const results = compute([
			...cities(),
			{
				...empty("10"),
				debtYears: { value: 5, year: 2025 },
				disasters: { value: 1, year: 0 },
				hazards: { value: 1, year: 0 },
				populationTrend: { value: 50, year: 0 },
				tax: { value: 5, year: 2025 },
				tension: { value: 4, year: 0 },
				thermalSieve: { value: 5, year: 2025 },
				unemployment: { value: 5, year: 2021 },
				vacancy: { value: 5, year: 2021 },
			},
		]);

		expect(results.get("10")?.scores.investor.coverage).toBe(66);
		expect(results.get("10")?.scores.investor.score).toBeDefined();
	});

	test("should rescale the weights when an indicator is missing", () => {
		const results = compute([...cities(), { ...city(10), burglary: undefined }]);

		expect(results.get("10")?.scores.buyer.coverage).toBe(89);
		expect(results.get("10")?.burglaryComparison).toBeUndefined();
		expect(results.get("10")?.scores.buyer.score).toBeDefined();
	});

	test("should not produce a score when too little weight is available", () => {
		const results = compute([
			...cities(),
			{
				...empty("10"),
				disasters: { value: 1, year: 0 },
				fibre: { value: 90, year: 2025 },
				hazards: { value: 1, year: 0 },
				price: { value: 5, year: 2025 },
			},
			{
				...empty("11"),
				burglary: { value: 1, year: 2025 },
				tax: { value: 1, year: 2025 },
			},
		]);

		expect(results.get("10")?.scores.buyer).toStrictEqual({ coverage: 25, score: undefined });
		expect(results.get("11")?.scores.buyer).toStrictEqual({ coverage: 30, score: undefined });
		expect(results.get("11")?.scores.tenant).toStrictEqual({ coverage: 12, score: undefined });
	});

	test("should penalise a commune whose municipal debt and thermal sieves are worse than its peers", () => {
		const peers = cities();
		const indebted = { ...city(5), debtYears: { value: 1000, year: 2025 } };
		const sieve = { ...city(5), code: "sieve", thermalSieve: { value: 1000, year: 2025 } };
		const unaffected = { ...city(5), code: "reference" };
		const results = compute([...peers, indebted, sieve, unaffected]);
		const reference = results.get("reference")?.scores;

		expect(reference?.buyer.score).toBeDefined();
		expect(results.get("5")?.scores.buyer.score).toBeLessThan(reference?.buyer.score as number);

		expect(results.get("sieve")?.scores.investor.score).toBeLessThan(
			reference?.investor.score as number,
		);
	});

	test("should penalise a commune exposed to aircraft noise compared to the unexposed ones", () => {
		const unexposed = cities().map((input) => {
			return Object.assign(input, {
				aircraftNoise: {
					value: 0,
					year: 0,
				},
			});
		});

		const exposed = { ...city(5), aircraftNoise: { value: 3, year: 0 }, code: "exposed" };
		const reference = { ...city(5), aircraftNoise: { value: 0, year: 0 }, code: "reference" };
		const results = compute([...unexposed, exposed, reference]);

		for (const persona of ["buyer", "investor", "tenant"] as const) {
			expect(results.get("exposed")?.scores[persona].score).toBeLessThan(
				results.get("reference")?.scores[persona].score as number,
			);
		}
	});

	test("should rank facilities among communes of the same size", () => {
		const villages = cities().map((input) => {
			return Object.assign(input, { population: 100 });
		});

		const town: Fields = {
			...empty("town", 20_000),
			doctors: { value: 1000, year: 2025 },
		};

		const withoutTown = compute(villages).get("0")?.scores.buyer.score;
		const withTown = compute([...villages, town]).get("0")?.scores.buyer.score;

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

		const results = compute([
			...tied,
			{ ...city(10), tax: { value: Number.NaN, year: 2025 } },
			{ ...city(11), tax: { value: 100, year: 2024 } },
		]);

		expect(results.get("3")?.taxComparison).toStrictEqual({ median: 2, peerCount: 10 });
		expect(results.get("10")?.taxComparison).toBeUndefined();
		expect(results.get("11")?.taxComparison).toBeUndefined();
	});
});
