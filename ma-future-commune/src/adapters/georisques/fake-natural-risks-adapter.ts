import { NaturalRisks } from "../../hexagon";
import type { NaturalRisksPort } from "../../hexagon";
import { FakeCityDataLookupAdapter } from "../city-data-lookup/fake-city-data-lookup-adapter";

const DEMO_COMPARISON_CITIES = [
	{
		code: "78646",
	},
	{
		code: "78498",
	},
	{
		code: "78517",
	},
	{
		code: "78586",
	},
	{
		code: "78551",
	},
	{
		code: "78423",
	},
	{
		code: "78361",
	},
] as const;

const SAMPLE: Readonly<Record<string, NaturalRisks>> = {
	...Object.fromEntries(
		DEMO_COMPARISON_CITIES.map((city, index) => {
			return [
				city.code,
				new NaturalRisks({
					clayShrinkSwellExposure: "low",
					hazards: ["Inondation"],
					naturalDisasterCount: 3 + index,
					naturalDisasterEvents: undefined,
					radonPotential: 1,
					seismicZone: 1,
				}),
			];
		}),
	),
	"44109": new NaturalRisks({
		clayShrinkSwellExposure: "medium",
		hazards: ["Inondation", "Mouvement de terrain", "Phénomène lié à l'atmosphère"],
		naturalDisasterCount: 12,
		naturalDisasterEvents: undefined,
		radonPotential: 3,
		seismicZone: 3,
	}),
	"56260": new NaturalRisks({
		clayShrinkSwellExposure: "low",
		hazards: ["Inondation", "Submersion marine", "Phénomène lié à l'atmosphère"],
		naturalDisasterCount: 8,
		naturalDisasterEvents: undefined,
		radonPotential: 3,
		seismicZone: 2,
	}),
	"74010": new NaturalRisks({
		clayShrinkSwellExposure: "none",
		hazards: ["Inondation", "Mouvement de terrain", "Séisme", "Avalanche"],
		naturalDisasterCount: 15,
		naturalDisasterEvents: undefined,
		radonPotential: 2,
		seismicZone: 4,
	}),
	"78646": new NaturalRisks({
		clayShrinkSwellExposure: "medium",
		hazards: ["Inondation", "Mouvement de terrain"],
		naturalDisasterCount: 2,
		naturalDisasterEvents: [
			{ date: "2021-06-18", hazard: "Inondation et coulée de boue" },
			{ date: "2018-05-30", hazard: "Mouvement de terrain" },
		],
		radonPotential: 1,
		seismicZone: 1,
	}),
};

/** Demo data of natural risks, served in place of the real provider. */
export class FakeNaturalRisksAdapter
	extends FakeCityDataLookupAdapter<NaturalRisks>
	implements NaturalRisksPort
{
	public constructor() {
		super(SAMPLE);
	}
}
