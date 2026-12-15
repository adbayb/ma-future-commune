import { LandSales } from "../../hexagon";
import type { LandSalesPort } from "../../hexagon";
import { FakeCityDataLookupAdapter } from "../city-data-lookup/fake-city-data-lookup-adapter";

const SAMPLE: Readonly<Record<string, LandSales>> = {
	"44109": new LandSales({
		fromYear: 2023,
		sales: [
			{ area: 350, price: 145_000 },
			{ area: 420, price: 168_000 },
			{ area: 510, price: 190_000 },
			{ area: 8000, price: 900_000 },
		],
		toYear: 2025,
	}),
	"56260": new LandSales({
		fromYear: 2023,
		sales: [
			{ area: 450, price: 120_000 },
			{ area: 600, price: 150_000 },
		],
		toYear: 2025,
	}),
	"78646": new LandSales({
		fromYear: 2023,
		sales: [
			{ area: 400, price: 280_000 },
			{ area: 500, price: 360_000 },
			{ area: 600, price: 450_000 },
		],
		toYear: 2025,
	}),
};

/** Demo data of land sales, served in place of DVF. */
export class FakeLandSalesAdapter
	extends FakeCityDataLookupAdapter<LandSales>
	implements LandSalesPort
{
	public constructor() {
		super(SAMPLE);
	}
}
