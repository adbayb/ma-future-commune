import { LocalServices } from "../../hexagon";
import type { LocalServicesPort } from "../../hexagon";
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

const SAMPLE: Readonly<Record<string, LocalServices>> = {
	...Object.fromEntries(
		DEMO_COMPARISON_CITIES.map((city) => {
			return [
				city.code,
				new LocalServices({
					facilityCounts: {
						bakery: Math.round(city.population / 1800),
						childcare: Math.round(city.population / 2500),
						dentist: Math.round(city.population / 1200),
						gendarmerie: 1,
						generalPractitioner: Math.round(city.population / 1000),
						hospital: 2,
						pharmacy: Math.round(city.population / 3000),
						police: 1,
						postOffice: Math.round(city.population / 15_000),
						supermarket: Math.round(city.population / 5000),
						swimmingPool: 2,
						trainStation: city.code === "78646" ? 3 : 1,
					},
					year: 2025,
				}),
			];
		}),
	),
	"44109": new LocalServices({
		facilityCounts: {
			bakery: 190,
			childcare: 160,
			dentist: 260,
			gendarmerie: 1,
			generalPractitioner: 380,
			hospital: 9,
			pharmacy: 110,
			police: 2,
			postOffice: 14,
			supermarket: 60,
			swimmingPool: 12,
			trainStation: 3,
		},
		year: 2025,
	}),
	"56260": new LocalServices({
		facilityCounts: {
			bakery: 40,
			childcare: 25,
			dentist: 50,
			gendarmerie: 1,
			generalPractitioner: 70,
			hospital: 2,
			pharmacy: 20,
			police: 1,
			postOffice: 3,
			supermarket: 14,
			swimmingPool: 2,
			trainStation: 1,
		},
		year: 2025,
	}),
	"74010": new LocalServices({
		facilityCounts: {
			bakery: 80,
			childcare: 55,
			dentist: 110,
			gendarmerie: 1,
			generalPractitioner: 130,
			hospital: 3,
			pharmacy: 45,
			police: 2,
			postOffice: 8,
			supermarket: 25,
			swimmingPool: 4,
			trainStation: 2,
		},
		year: 2025,
	}),
};

/** Demo data of local services, served in place of INSEE Melodi. */
export class FakeLocalServicesAdapter
	extends FakeCityDataLookupAdapter<LocalServices>
	implements LocalServicesPort
{
	public constructor() {
		super(SAMPLE);
	}
}
