import { HousingZone } from "../../hexagon";
import type { HousingZonePort } from "../../hexagon";
import { FakeCityDataLookupAdapter } from "../city-data-lookup/fake-city-data-lookup-adapter";

const DEMO_COMPARISON_CITIES = [
	{ code: "78646" },
	{ code: "78498" },
	{ code: "78517" },
	{ code: "78586" },
	{ code: "78551" },
	{ code: "78423" },
	{ code: "78361" },
] as const;

const SAMPLE: Readonly<Record<string, HousingZone>> = {
	...Object.fromEntries(
		DEMO_COMPARISON_CITIES.map((city, index) => {
			const codes = ["A", "B1", "B2", "C", "B1", "A", "B2"] as const;

			return [city.code, new HousingZone({ code: codes[index % codes.length] ?? "B1" })];
		}),
	),
	"44109": new HousingZone({ code: "A" }),
	"56260": new HousingZone({ code: "B1" }),
	"74010": new HousingZone({ code: "A" }),
	"78646": new HousingZone({ code: "A" }),
};

/** Demo data of housing zoning, served in place of data.gouv.fr tabular files. */
export class FakeHousingZoneAdapter
	extends FakeCityDataLookupAdapter<HousingZone>
	implements HousingZonePort
{
	public constructor() {
		super(SAMPLE);
	}
}
