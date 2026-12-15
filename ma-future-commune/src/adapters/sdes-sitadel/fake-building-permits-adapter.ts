import { BuildingPermits } from "../../hexagon";
import type { BuildingPermitsPort } from "../../hexagon";
import { FakeCityDataLookupAdapter } from "../city-data-lookup/fake-city-data-lookup-adapter";

// Real Sitadel figures (SDES, 2021-2025) for the sample communes.
const toPermits = (rows: readonly (readonly [number, number, number])[]): BuildingPermits => {
	return new BuildingPermits({
		years: rows.map(
			([authorisedDwellings, authorisedCollectiveDwellings, startedDwellings], index) => {
				return {
					authorisedCollectiveDwellings,
					authorisedDwellings,
					startedDwellings,
					year: 2021 + index,
				};
			},
		),
	});
};

const SAMPLE: Readonly<Record<string, BuildingPermits>> = {
	"2A004": toPermits([
		[285, 234, 353],
		[280, 197, 287],
		[832, 730, 147],
		[452, 440, 327],
		[339, 309, 156],
	]),
	"01001": toPermits([
		[8, 0, 4],
		[2, 0, 6],
		[1, 0, 0],
		[1, 0, 0],
		[2, 0, 0],
	]),
	"02001": toPermits([
		[0, 0, 0],
		[0, 0, 0],
		[0, 0, 0],
		[0, 0, 0],
		[0, 0, 0],
	]),
	"13055": toPermits([
		[2587, 1801, 2529],
		[3979, 2757, 3017],
		[3420, 2311, 2328],
		[2778, 2054, 3278],
		[2802, 2102, 2197],
	]),
	"21010": toPermits([
		[0, 0, 0],
		[0, 0, 0],
		[0, 0, 0],
		[1, 0, 0],
		[0, 0, 0],
	]),
	"21011": toPermits([
		[0, 0, 0],
		[0, 0, 0],
		[0, 0, 0],
		[0, 0, 0],
		[0, 0, 0],
	]),
	"44109": toPermits([
		[2265, 2092, 1869],
		[1729, 1359, 2354],
		[2207, 1748, 703],
		[1438, 1062, 1234],
		[1229, 1118, 1367],
	]),
	"55050": toPermits([
		[0, 0, 0],
		[0, 0, 0],
		[0, 0, 0],
		[0, 0, 0],
		[0, 0, 0],
	]),
	"69123": toPermits([
		[3337, 1883, 2109],
		[2272, 1793, 2315],
		[1795, 1474, 696],
		[1556, 1072, 1534],
		[1835, 705, 1269],
	]),
	"74010": toPermits([
		[411, 150, 660],
		[1129, 957, 514],
		[1438, 514, 428],
		[500, 117, 943],
		[1321, 919, 648],
	]),
	"75056": toPermits([
		[2675, 1820, 3272],
		[2444, 1738, 2053],
		[1906, 898, 1212],
		[4073, 2012, 1349],
		[1690, 1391, 2323],
	]),
	"78490": toPermits([
		[146, 13, 87],
		[538, 499, 227],
		[150, 140, 577],
		[7, 0, 17],
		[25, 3, 5],
	]),
	// Demo value (plausible, not published).
	"78646": toPermits([
		[420, 330, 380],
		[390, 300, 410],
		[350, 270, 300],
		[310, 240, 280],
		[360, 280, 290],
	]),
	"97411": toPermits([
		[879, 478, 840],
		[1336, 813, 1324],
		[867, 417, 638],
		[445, 184, 418],
		[422, 254, 688],
	]),
	"97608": toPermits([
		[0, 0, 6],
		[0, 0, 0],
		[0, 0, 0],
		[0, 0, 7],
		[0, 0, 0],
	]),
};

/** Demo data of building permits, served in place of SDES Sitadel. */
export class FakeBuildingPermitsAdapter
	extends FakeCityDataLookupAdapter<BuildingPermits>
	implements BuildingPermitsPort
{
	public constructor() {
		super(SAMPLE);
	}
}
