import { LocalTaxRates } from "../../hexagon";
import type { LocalTaxRatesPort } from "../../hexagon";
import { FakeCityDataLookupAdapter } from "../city-data-lookup/fake-city-data-lookup-adapter";

const DEMO_COMPARISON_CITIES = [
	{ code: "78646", tax: 38 },
	{ code: "78498", tax: 41 },
	{ code: "78517", tax: 39 },
	{ code: "78586", tax: 36 },
	{ code: "78551", tax: 33 },
	{ code: "78423", tax: 35 },
	{ code: "78361", tax: 43 },
] as const;

const SAMPLE: Readonly<Record<string, LocalTaxRates>> = {
	...Object.fromEntries(
		DEMO_COMPARISON_CITIES.map((city) => {
			return [
				city.code,
				new LocalTaxRates({
					developedLand: city.tax,
					developedLandCity: city.tax - 3,
					developedLandIntercommunality: 2,
					secondaryHousing: 25,
					undevelopedLand: 45,
					wasteCollection: 7,
					year: 2024,
				}),
			];
		}),
	),
	"44109": new LocalTaxRates({
		developedLand: 46.9,
		developedLandCity: 44.5,
		developedLandIntercommunality: 0,
		secondaryHousing: 39.5,
		undevelopedLand: 60.2,
		wasteCollection: 8.7,
		year: 2024,
	}),
	"56260": new LocalTaxRates({
		developedLand: 41.6,
		developedLandCity: 38.9,
		developedLandIntercommunality: 1.9,
		secondaryHousing: 33.8,
		undevelopedLand: 52.1,
		wasteCollection: undefined,
		year: 2024,
	}),
	"74010": new LocalTaxRates({
		developedLand: 26.3,
		developedLandCity: 24.1,
		developedLandIntercommunality: 1.2,
		secondaryHousing: 25.1,
		undevelopedLand: 38.4,
		wasteCollection: 6.1,
		year: 2024,
	}),
};

/** Demo data of local tax rates, served in place of data.economie.gouv.fr. */
export class FakeLocalTaxRatesAdapter
	extends FakeCityDataLookupAdapter<LocalTaxRates>
	implements LocalTaxRatesPort
{
	public constructor() {
		super(SAMPLE);
	}
}
