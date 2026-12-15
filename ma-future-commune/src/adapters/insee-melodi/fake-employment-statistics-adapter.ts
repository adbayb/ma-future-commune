import { EmploymentStatistics } from "../../hexagon";
import type { EmploymentStatisticsPort } from "../../hexagon";
import { FakeCityDataLookupAdapter } from "../city-data-lookup/fake-city-data-lookup-adapter";

const DEMO_COMPARISON_CITIES = [
	{ code: "78646", population: 85_000 },
	{ code: "78498", population: 38_000 },
	{ code: "78517", population: 27_000 },
	{ code: "78586", population: 52_000 },
	{ code: "78551", population: 45_000 },
	{ code: "78423", population: 33_000 },
	{ code: "78361", population: 45_000 },
] as const;

const SAMPLE: Readonly<Record<string, EmploymentStatistics>> = {
	...Object.fromEntries(
		DEMO_COMPARISON_CITIES.map((city, index) => {
			return [
				city.code,
				new EmploymentStatistics({
					activePopulation: Math.round(city.population / 2),
					unemployedPopulation: Math.round(
						(city.population / 2) * (0.06 + index * 0.012),
					),
					year: 2021,
				}),
			];
		}),
	),
	"44109": new EmploymentStatistics({
		activePopulation: 165_000,
		unemployedPopulation: 20_000,
		year: 2021,
	}),
	"56260": new EmploymentStatistics({
		activePopulation: 25_000,
		unemployedPopulation: 2900,
		year: 2021,
	}),
	"74010": new EmploymentStatistics({
		activePopulation: 68_000,
		unemployedPopulation: 5600,
		year: 2021,
	}),
	"78646": new EmploymentStatistics({
		activePopulation: 42_000,
		unemployedPopulation: 3000,
		year: 2021,
	}),
};

/** Demo data of employment statistics, served in place of INSEE Melodi. */
export class FakeEmploymentStatisticsAdapter
	extends FakeCityDataLookupAdapter<EmploymentStatistics>
	implements EmploymentStatisticsPort
{
	public constructor() {
		super(SAMPLE);
	}
}
