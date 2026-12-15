import { LandCover } from "../../hexagon";
import type { LandCoverPort } from "../../hexagon";
import { FakeCityDataLookupAdapter } from "../city-data-lookup/fake-city-data-lookup-adapter";

const YEAR = 2018;

const consumption = (hectares: number) => {
	return { firstYear: 2014, hectares, lastYear: 2024 };
};

// Corine Land Cover 2018 and consumption 2014-2024 (hectares), as published for these communes.
const SAMPLE: Readonly<Record<string, LandCover>> = {
	"2A004": new LandCover({
		agriculturalHectares: 1518.4,
		artificialisedHectares: 1765.5,
		consumption: consumption(77.8),
		naturalHectares: 4947.9,
		waterHectares: 30.8,
		year: YEAR,
	}),
	"01001": new LandCover({
		agriculturalHectares: 1138.5,
		artificialisedHectares: 57.8,
		consumption: consumption(4.5),
		naturalHectares: 377.6,
		waterHectares: 0,
		year: YEAR,
	}),
	"02001": new LandCover({
		agriculturalHectares: 459.9,
		artificialisedHectares: 44.5,
		consumption: consumption(0.4),
		naturalHectares: 94.5,
		waterHectares: 0,
		year: YEAR,
	}),
	"13055": new LandCover({
		agriculturalHectares: 271.5,
		artificialisedHectares: 13_455.8,
		consumption: consumption(151.9),
		naturalHectares: 9572,
		waterHectares: 147.2,
		year: YEAR,
	}),
	"21010": new LandCover({
		agriculturalHectares: 209.7,
		artificialisedHectares: 29.3,
		consumption: consumption(0.1),
		naturalHectares: 0.2,
		waterHectares: 0,
		year: YEAR,
	}),
	"21011": new LandCover({
		agriculturalHectares: 1346.4,
		artificialisedHectares: 0,
		consumption: consumption(0.5),
		naturalHectares: 119.1,
		waterHectares: 0,
		year: YEAR,
	}),
	"44109": new LandCover({
		agriculturalHectares: 488.9,
		artificialisedHectares: 5487,
		consumption: consumption(81.5),
		naturalHectares: 146.5,
		waterHectares: 441.4,
		year: YEAR,
	}),
	"55050": new LandCover({
		agriculturalHectares: 279.5,
		artificialisedHectares: 0,
		consumption: consumption(0),
		naturalHectares: 657.4,
		waterHectares: 0,
		year: YEAR,
	}),
	"69123": new LandCover({
		agriculturalHectares: 0,
		artificialisedHectares: 4477.1,
		consumption: consumption(3.9),
		naturalHectares: 0,
		waterHectares: 331.4,
		year: YEAR,
	}),
	"74010": new LandCover({
		agriculturalHectares: 1610.7,
		artificialisedHectares: 3303.5,
		consumption: consumption(105.8),
		naturalHectares: 1745,
		waterHectares: 294.3,
		year: YEAR,
	}),
	"75056": new LandCover({
		agriculturalHectares: 0,
		artificialisedHectares: 10_295,
		consumption: consumption(0),
		naturalHectares: 0,
		waterHectares: 249,
		year: YEAR,
	}),
	"78490": new LandCover({
		agriculturalHectares: 421.1,
		artificialisedHectares: 870.2,
		consumption: consumption(16.8),
		naturalHectares: 483.5,
		waterHectares: 0,
		year: YEAR,
	}),
	// Demo value (plausible, not published).
	"78646": new LandCover({
		agriculturalHectares: 310,
		artificialisedHectares: 1590,
		consumption: consumption(22.5),
		naturalHectares: 1050,
		waterHectares: 40,
		year: YEAR,
	}),
};

/** Demo data of land cover, served in place of OFB and Cerema. */
export class FakeLandCoverAdapter
	extends FakeCityDataLookupAdapter<LandCover>
	implements LandCoverPort
{
	public constructor() {
		super(SAMPLE);
	}
}
