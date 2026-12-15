import { AirQuality } from "../../hexagon";
import type { AirQualityPort } from "../../hexagon";
import { FakeCityDataLookupAdapter } from "../city-data-lookup/fake-city-data-lookup-adapter";

const YEAR = 2025;

// Daily ATMO index 2025 as published by Atmo France; communes without a regional feed are omitted.
const SAMPLE: Readonly<Record<string, AirQuality>> = {
	"01001": new AirQuality({
		badDays: 19,
		goodDays: 287,
		meanIndex: 2.21,
		observedDays: 360,
		year: YEAR,
	}),
	"13055": new AirQuality({
		badDays: 26,
		goodDays: 239,
		meanIndex: 2.41,
		observedDays: 361,
		year: YEAR,
	}),
	"21010": new AirQuality({
		badDays: 21,
		goodDays: 277,
		meanIndex: 2.27,
		observedDays: 365,
		year: YEAR,
	}),
	"21011": new AirQuality({
		badDays: 5,
		goodDays: 300,
		meanIndex: 2.13,
		observedDays: 365,
		year: YEAR,
	}),
	"44109": new AirQuality({
		badDays: 16,
		goodDays: 290,
		meanIndex: 2.24,
		observedDays: 363,
		year: YEAR,
	}),
	"69123": new AirQuality({
		badDays: 39,
		goodDays: 235,
		meanIndex: 2.46,
		observedDays: 360,
		year: YEAR,
	}),
	"74010": new AirQuality({
		badDays: 39,
		goodDays: 216,
		meanIndex: 2.5,
		observedDays: 360,
		year: YEAR,
	}),
	// Demo value (plausible, not published).
	"78646": new AirQuality({
		badDays: 28,
		goodDays: 250,
		meanIndex: 2.38,
		observedDays: 360,
		year: YEAR,
	}),
};

/** Demo data of air quality, served in place of Atmo France. */
export class FakeAirQualityAdapter
	extends FakeCityDataLookupAdapter<AirQuality>
	implements AirQualityPort
{
	public constructor() {
		super(SAMPLE);
	}
}
