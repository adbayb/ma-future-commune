import { AircraftNoise } from "../../hexagon";
import type { AircraftNoisePort } from "../../hexagon";
import { FakeCityDataLookupAdapter } from "../city-data-lookup/fake-city-data-lookup-adapter";

/*
 * Real values computed from the DGAC noise exposure plans (PEB, 2020) and commune contours; communes
 * without a plan (most of them) are omitted.
 */
const SAMPLE: Readonly<Record<string, AircraftNoise>> = {
	"2A004": new AircraftNoise({
		airports: ["AJACCIO"],
		exposedAreaPercentage: 0,
		year: 2020,
		zone: "A",
	}),
	"06088": new AircraftNoise({
		airports: ["NICE"],
		exposedAreaPercentage: 3,
		year: 2020,
		zone: "A",
	}),
	"13055": new AircraftNoise({
		airports: ["M. PROVENCE"],
		exposedAreaPercentage: 0,
		year: 2020,
		zone: "C",
	}),
	"31069": new AircraftNoise({
		airports: ["T. BLAGNAC"],
		exposedAreaPercentage: 8,
		year: 2020,
		zone: "A",
	}),
	"44109": new AircraftNoise({
		airports: ["NANTES"],
		exposedAreaPercentage: 0,
		year: 2020,
		zone: "C",
	}),
	"74010": new AircraftNoise({
		airports: ["ANNECY"],
		exposedAreaPercentage: 0,
		year: 2020,
		zone: "A",
	}),
	"75056": new AircraftNoise({
		airports: ["ISSY-LES-MOULINEAUX"],
		exposedAreaPercentage: 0,
		year: 2020,
		zone: "A",
	}),
	"78490": new AircraftNoise({
		airports: ["CHAVENAY VILLEPREUX"],
		exposedAreaPercentage: 1,
		year: 2020,
		zone: "C",
	}),
	"95585": new AircraftNoise({
		airports: ["P. CH. DE GAULLE"],
		exposedAreaPercentage: 76,
		year: 2020,
		zone: "C",
	}),
};

/** Demo data of aircraft noise, served in place of the DGAC noise exposure plans. */
export class FakeAircraftNoiseAdapter
	extends FakeCityDataLookupAdapter<AircraftNoise>
	implements AircraftNoisePort
{
	public constructor() {
		super(SAMPLE);
	}
}
