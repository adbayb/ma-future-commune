import { EnergyPerformance } from "../../hexagon";
import type { EnergyPerformancePort } from "../../hexagon";
import { FakeCityDataLookupAdapter } from "../city-data-lookup/fake-city-data-lookup-adapter";

const sample = (counts: readonly [number, number, number, number, number, number, number]) => {
	const [A, B, C, D, E, F, G] = counts;

	return new EnergyPerformance({ dwellingsByClass: { A, B, C, D, E, F, G }, year: 2026 });
};

// Real counts (ADEME aggregation) for the cities with a measured value, plausible otherwise.
const SAMPLE: Readonly<Record<string, EnergyPerformance>> = {
	"2A004": sample([1405, 2163, 6237, 2602, 728, 150, 27]),
	"01001": sample([4, 18, 60, 80, 40, 20, 8]),
	"02001": sample([1, 6, 30, 45, 30, 14, 6]),
	"13055": sample([3, 1, 7, 13, 5, 1, 0]),
	"21010": sample([2, 10, 40, 50, 30, 12, 6]),
	"21011": sample([1, 5, 20, 30, 18, 8, 3]),
	"44109": sample([2200, 6800, 30_000, 33_000, 12_000, 4500, 1900]),
	"55050": sample([0, 3, 14, 18, 12, 6, 2]),
	"56260": sample([900, 2500, 7000, 9000, 4500, 1700, 700]),
	"69123": sample([0, 1, 19, 25, 13, 2, 1]),
	"74010": sample([8, 25, 70, 85, 40, 15, 5]),
	"75056": sample([0, 8, 173, 223, 5, 6, 4]),
	"78361": sample([100, 500, 2600, 4500, 3200, 1700, 900]),
	"78423": sample([600, 2100, 4200, 3800, 1500, 500, 200]),
	"78490": sample([2, 12, 40, 60, 28, 10, 4]),
	"78498": sample([200, 900, 3500, 5000, 3000, 1400, 600]),
	"78517": sample([100, 700, 2200, 3000, 2000, 800, 300]),
	"78551": sample([300, 1200, 4000, 5500, 3000, 1300, 500]),
	"78586": sample([150, 800, 3600, 5200, 3300, 1500, 700]),
	"78646": sample([500, 1800, 6500, 8500, 5200, 2200, 900]),
	"97411": sample([1, 3, 17, 20, 8, 4, 3]),
	"97608": sample([0, 0, 1, 15, 3, 0, 0]),
};

/** Demo data of energy performance, served in place of ADEME. */
export class FakeEnergyPerformanceAdapter
	extends FakeCityDataLookupAdapter<EnergyPerformance>
	implements EnergyPerformancePort
{
	public constructor() {
		super(SAMPLE);
	}
}
