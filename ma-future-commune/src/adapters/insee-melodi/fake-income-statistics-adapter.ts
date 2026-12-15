import { IncomeStatistics } from "../../hexagon";
import type { IncomeStatisticsPort } from "../../hexagon";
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

const SAMPLE: Readonly<Record<string, IncomeStatistics>> = {
	...Object.fromEntries(
		DEMO_COMPARISON_CITIES.map((city, index) => {
			return [
				city.code,
				new IncomeStatistics({
					medianLivingStandard: 21_500 + index * 1300,
					povertyRate: 15 - index * 0.9,
					year: 2021,
				}),
			];
		}),
	),
	"44109": new IncomeStatistics({ medianLivingStandard: 23_500, povertyRate: 17, year: 2021 }),
	"56260": new IncomeStatistics({ medianLivingStandard: 22_900, povertyRate: 13.5, year: 2021 }),
	"74010": new IncomeStatistics({ medianLivingStandard: 28_700, povertyRate: 10.2, year: 2021 }),
	"78646": new IncomeStatistics({ medianLivingStandard: 30_000, povertyRate: 9, year: 2021 }),
};

/** Demo data of income statistics, served in place of INSEE Melodi. */
export class FakeIncomeStatisticsAdapter
	extends FakeCityDataLookupAdapter<IncomeStatistics>
	implements IncomeStatisticsPort
{
	public constructor() {
		super(SAMPLE);
	}
}
