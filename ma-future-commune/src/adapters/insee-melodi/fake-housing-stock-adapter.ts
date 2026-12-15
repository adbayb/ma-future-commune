import { HousingStock } from "../../hexagon";
import type { HousingStockPort } from "../../hexagon";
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

const SAMPLE: Readonly<Record<string, HousingStock>> = {
	...Object.fromEntries(
		DEMO_COMPARISON_CITIES.map((city, index) => {
			const dwellings = Math.round(city.population * 0.55);
			const mainResidences = Math.round(dwellings * 0.9);

			return [
				city.code,
				new HousingStock({
					dwellings,
					houses: Math.round(dwellings * 0.2),
					mainResidences,
					ownerOccupied: Math.round(mainResidences * 0.5),
					secondaryResidences: Math.round(dwellings * 0.03),
					socialRented: Math.round(mainResidences * (0.08 + index * 0.012)),
					vacantDwellings: Math.round(dwellings * (0.05 + index * 0.004)),
					year: 2022,
				}),
			];
		}),
	),
	"44109": new HousingStock({
		dwellings: 190_000,
		houses: 38_000,
		mainResidences: 172_000,
		ownerOccupied: 63_000,
		secondaryResidences: 4000,
		socialRented: 35_000,
		vacantDwellings: 14_000,
		year: 2022,
	}),
	"56260": new HousingStock({
		dwellings: 33_000,
		houses: 12_500,
		mainResidences: 28_500,
		ownerOccupied: 13_500,
		secondaryResidences: 1800,
		socialRented: 5000,
		vacantDwellings: 2700,
		year: 2022,
	}),
	"74010": new HousingStock({
		dwellings: 72_000,
		houses: 11_000,
		mainResidences: 63_000,
		ownerOccupied: 30_000,
		secondaryResidences: 4500,
		socialRented: 12_000,
		vacantDwellings: 4500,
		year: 2022,
	}),
	"78646": new HousingStock({
		dwellings: 45_000,
		houses: 8000,
		mainResidences: 40_000,
		ownerOccupied: 20_000,
		secondaryResidences: 2000,
		socialRented: 6000,
		vacantDwellings: 3000,
		year: 2022,
	}),
};

/** Demo data of housing stock, served in place of INSEE Melodi. */
export class FakeHousingStockAdapter
	extends FakeCityDataLookupAdapter<HousingStock>
	implements HousingStockPort
{
	public constructor() {
		super(SAMPLE);
	}
}
