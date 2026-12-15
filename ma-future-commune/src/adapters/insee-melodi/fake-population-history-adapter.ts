import { PopulationHistory } from "../../hexagon";
import type { PopulationHistoryPort } from "../../hexagon";
import { FakeCityDataLookupAdapter } from "../city-data-lookup/fake-city-data-lookup-adapter";

const DEMO_COMPARISON_CITIES = [
	{
		code: "78646",
		population: 85_000,
	},
	{
		code: "78498",
		population: 38_000,
	},
	{
		code: "78517",
		population: 27_000,
	},
	{
		code: "78586",
		population: 52_000,
	},
	{
		code: "78551",
		population: 45_000,
	},
	{
		code: "78423",
		population: 33_000,
	},
	{
		code: "78361",
		population: 45_000,
	},
] as const;

const SAMPLE: Readonly<Record<string, PopulationHistory>> = {
	...Object.fromEntries(
		DEMO_COMPARISON_CITIES.map((city, index) => {
			return [
				city.code,
				new PopulationHistory({
					populationByYear: new Map([
						[2012, Math.round(city.population / (1 + 0.06 - index * 0.015))],
						[2017, Math.round(city.population / (1 + 0.03 - index * 0.007))],
						[2022, city.population],
					]),
				}),
			];
		}),
	),
	"44109": new PopulationHistory({
		populationByYear: new Map([
			[2012, 291_604],
			[2017, 309_346],
			[2022, 323_204],
		]),
	}),
	"56260": new PopulationHistory({
		populationByYear: new Map([
			[2012, 52_983],
			[2017, 53_352],
			[2022, 55_190],
		]),
	}),
	"74010": new PopulationHistory({
		populationByYear: new Map([
			[2013, 124_000],
			[2023, 131_000],
		]),
	}),
	"78646": new PopulationHistory({
		populationByYear: new Map([
			[2012, 82_000],
			[2017, 83_500],
			[2022, 85_000],
		]),
	}),
};

/** Demo data of population history, served in place of the real provider. */
export class FakePopulationHistoryAdapter
	extends FakeCityDataLookupAdapter<PopulationHistory>
	implements PopulationHistoryPort
{
	public constructor() {
		super(SAMPLE);
	}
}
