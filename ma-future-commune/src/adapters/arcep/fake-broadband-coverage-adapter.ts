import { BroadbandCoverage } from "../../hexagon";
import type { BroadbandCoveragePort } from "../../hexagon";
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

const SAMPLE: Readonly<Record<string, BroadbandCoverage>> = {
	...Object.fromEntries(
		DEMO_COMPARISON_CITIES.map((city, index) => {
			return [
				city.code,
				new BroadbandCoverage({
					date: "2026-06-30",
					fibreEligiblePremises: Math.round(city.population * (0.8 + index * 0.025)),
					premises: city.population,
				}),
			];
		}),
	),
	"44109": new BroadbandCoverage({
		date: "2026-06-30",
		fibreEligiblePremises: 225_000,
		premises: 231_000,
	}),
	"56260": new BroadbandCoverage({
		date: "2026-06-30",
		fibreEligiblePremises: 37_000,
		premises: 38_500,
	}),
	"74010": new BroadbandCoverage({
		date: "2026-06-30",
		fibreEligiblePremises: 86_000,
		premises: 92_000,
	}),
	"78646": new BroadbandCoverage({
		date: "2026-06-30",
		fibreEligiblePremises: 40_000,
		premises: 42_000,
	}),
};

/** Demo data of broadband coverage, served in place of ARCEP. */
export class FakeBroadbandCoverageAdapter
	extends FakeCityDataLookupAdapter<BroadbandCoverage>
	implements BroadbandCoveragePort
{
	public constructor() {
		super(SAMPLE);
	}
}
