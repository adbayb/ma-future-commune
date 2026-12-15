import { DevelopmentTax } from "../../hexagon";
import type { DevelopmentTaxPort } from "../../hexagon";
import { FakeCityDataLookupAdapter } from "../city-data-lookup/fake-city-data-lookup-adapter";

const SAMPLE: Readonly<Record<string, DevelopmentTax>> = {
	"44109": new DevelopmentTax({ baseRate: 5, maxSectorRate: 20, year: 2026 }),
	"56260": new DevelopmentTax({ baseRate: 4, maxSectorRate: undefined, year: 2022 }),
	"78646": new DevelopmentTax({ baseRate: 5, maxSectorRate: 10, year: 2026 }),
};

/** Demo data of development tax, served in place of data.economie.gouv.fr. */
export class FakeDevelopmentTaxAdapter
	extends FakeCityDataLookupAdapter<DevelopmentTax>
	implements DevelopmentTaxPort
{
	public constructor() {
		super(SAMPLE);
	}
}
