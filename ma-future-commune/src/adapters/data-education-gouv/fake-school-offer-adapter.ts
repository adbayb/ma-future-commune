import { SchoolOffer } from "../../hexagon";
import type { SchoolOfferPort } from "../../hexagon";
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

const SAMPLE: Readonly<Record<string, SchoolOffer>> = {
	...Object.fromEntries(
		DEMO_COMPARISON_CITIES.map((city) => {
			return [
				city.code,
				new SchoolOffer({
					highSchools: Math.round(city.population / 10_000),
					middleSchools: Math.round(city.population / 9000),
					primarySchools: Math.round(city.population / 3000),
				}),
			];
		}),
	),
	"44109": new SchoolOffer({ highSchools: 30, middleSchools: 35, primarySchools: 140 }),
	"56260": new SchoolOffer({ highSchools: 8, middleSchools: 7, primarySchools: 25 }),
	"74010": new SchoolOffer({ highSchools: 12, middleSchools: 12, primarySchools: 55 }),
};

/** Demo data of school offer, served in place of the real provider. */
export class FakeSchoolOfferAdapter
	extends FakeCityDataLookupAdapter<SchoolOffer>
	implements SchoolOfferPort
{
	public constructor() {
		super(SAMPLE);
	}
}
