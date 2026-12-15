import { CrimeStatistics } from "../../hexagon";
import type { CrimeStatisticsPort } from "../../hexagon";
import { FakeCityDataLookupAdapter } from "../city-data-lookup/fake-city-data-lookup-adapter";

const DEMO_COMPARISON_CITIES = [
	{
		burglary: 4.5,
		code: "78646",
		population: 85_000,
	},
	{
		burglary: 5.2,
		code: "78498",
		population: 38_000,
	},
	{
		burglary: 3.1,
		code: "78517",
		population: 27_000,
	},
	{
		burglary: 5.5,
		code: "78586",
		population: 52_000,
	},
	{
		burglary: 4,
		code: "78551",
		population: 45_000,
	},
	{
		burglary: 3.5,
		code: "78423",
		population: 33_000,
	},
	{
		burglary: 6,
		code: "78361",
		population: 45_000,
	},
] as const;

const SAMPLE: Readonly<Record<string, CrimeStatistics>> = {
	...Object.fromEntries(
		DEMO_COMPARISON_CITIES.map((city) => {
			return [
				city.code,
				new CrimeStatistics({
					offences: [
						{
							label: "Cambriolages de logement",
							count:
								city.code === "78646"
									? 203
									: Math.round((city.population * city.burglary) / 2000),
							ratePerThousand: city.burglary,
						},
						{
							label: "Violences physiques hors cadre familial",
							count: Math.round(city.population * 0.003),
							ratePerThousand: 3,
						},
					],
					year: 2025,
				}),
			];
		}),
	),
	"44109": new CrimeStatistics({
		offences: [
			{ label: "Cambriolages de logement", count: 1227, ratePerThousand: 6.3 },
			{ label: "Violences physiques hors cadre familial", count: 1457, ratePerThousand: 4.4 },
			{ label: "Vols avec armes", count: 72, ratePerThousand: 0.2 },
		],
		year: 2025,
	}),
	"56260": new CrimeStatistics({
		offences: [
			{ label: "Cambriolages de logement", count: 160, ratePerThousand: 4.2 },
			{ label: "Vols avec armes", count: undefined, ratePerThousand: undefined },
		],
		year: 2025,
	}),
	"74010": new CrimeStatistics({
		offences: [{ label: "Cambriolages de logement", count: 260, ratePerThousand: 4 }],
		year: 2025,
	}),
};

/** Demo data of crime statistics, served in place of the data.gouv.fr crime statistics. */
export class FakeCrimeStatisticsAdapter
	extends FakeCityDataLookupAdapter<CrimeStatistics>
	implements CrimeStatisticsPort
{
	public constructor() {
		super(SAMPLE);
	}
}
