import { AgeStructure } from "../../hexagon";
import type { AgeStructurePort } from "../../hexagon";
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

const SAMPLE: Readonly<Record<string, AgeStructure>> = {
	...Object.fromEntries(
		DEMO_COMPARISON_CITIES.map((city, index) => {
			// The older the commune, the lower its index in the list: ages vary across the demo communes.
			const { population } = city;
			const under15 = Math.round(population * (0.14 + index * 0.012));
			const from80 = Math.round(population * (0.06 - index * 0.004));
			const from65to79 = Math.round(population * (0.16 - index * 0.008));
			const from55to64 = Math.round(population * 0.12);
			const from40to54 = Math.round(population * 0.18);
			const from25to39 = Math.round(population * (0.18 + index * 0.006));

			const from15to24 =
				population - under15 - from80 - from65to79 - from55to64 - from40to54 - from25to39;

			return [
				city.code,
				new AgeStructure({
					from15to24,
					from25to39,
					from40to54,
					from55to64,
					from65to79,
					from80,
					under15,
					under20: under15 + Math.round(from15to24 * 0.5),
					year: 2022,
				}),
			];
		}),
	),
	"44109": new AgeStructure({
		from15to24: 61_485,
		from25to39: 83_845,
		from40to54: 55_953,
		from55to64: 28_699,
		from65to79: 31_950,
		from80: 14_937,
		under15: 50_865,
		under20: 75_326,
		year: 2023,
	}),
	"56260": new AgeStructure({
		from15to24: 9000,
		from25to39: 10_500,
		from40to54: 9800,
		from55to64: 7600,
		from65to79: 9200,
		from80: 3900,
		under15: 8200,
		under20: 11_800,
		year: 2023,
	}),
	"74010": new AgeStructure({
		from15to24: 17_000,
		from25to39: 28_000,
		from40to54: 24_000,
		from55to64: 14_500,
		from65to79: 15_500,
		from80: 6000,
		under15: 24_000,
		under20: 33_000,
		year: 2023,
	}),
};

/** Demo data of age structure, served in place of INSEE Melodi. */
export class FakeAgeStructureAdapter
	extends FakeCityDataLookupAdapter<AgeStructure>
	implements AgeStructurePort
{
	public constructor() {
		super(SAMPLE);
	}
}
