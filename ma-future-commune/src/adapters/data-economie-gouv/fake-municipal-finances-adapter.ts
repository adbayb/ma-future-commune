import { MunicipalFinances } from "../../hexagon";
import type { MunicipalFinancesPort } from "../../hexagon";
import { FakeCityDataLookupAdapter } from "../city-data-lookup/fake-city-data-lookup-adapter";

const YEAR = 2025;

const finances = (
	population: number,
	operatingIncomePerResident: number,
	operatingExpensePerResident: number,
	grossSavingsPerResident: number,
	debtPerResident: number,
	annuityPerResident: number,
	investmentPerResident: number,
): MunicipalFinances => {
	return new MunicipalFinances({
		annuityPerResident,
		debtPerResident,
		grossSavingsPerResident,
		investmentPerResident,
		operatingExpensePerResident,
		operatingIncomePerResident,
		population,
		year: YEAR,
	});
};

// Real values (DGFiP, 2025), except 44109 (plausible); 55050 has no inhabitants, hence no record.
const SAMPLE: Readonly<Record<string, MunicipalFinances>> = {
	"2A004": finances(76_164, 1478.85, 1518.57, 28.81, 1243.85, 152.08, 382),
	"01001": finances(875, 666.64, 652.6, 21.52, 1503.32, 128.5, 1888.88),
	"02001": finances(522, 600.18, 539.26, 103.75, 125.8, 34.37, 119.49),
	"13055": finances(883_466, 1654.75, 1623.96, 118.83, 1599.29, 180.29, 258.72),
	"21010": finances(141, 1824.21, 1230.36, 571.99, 31.17, 0, 198.42),
	"21011": finances(81, 845.46, 781.68, 82.47, 6.54, 0, 533.48),
	"44109": finances(318_808, 1610.2, 1405.6, 204.6, 1120.3, 139.4, 470.8),
	"56260": finances(54_000, 1500, 1350, 210, 980, 110, 420),
	"69123": finances(526_912, 1502.76, 1418.1, 163.53, 728.73, 76.92, 336.84),
	"74010": finances(134_131, 1938.31, 1718.64, 291.68, 535.93, 52.72, 544.07),
	"75056": finances(2_129_257, 4012.48, 3851.35, 381.82, 5335.4, 241.4, 753.03),
	"78361": finances(31_000, 1380, 1330, 95, 1250, 150, 230),
	"78423": finances(33_000, 1700, 1520, 230, 700, 90, 520),
	"78490": finances(32_315, 1561.54, 1427.43, 258.28, 1810.04, 184.77, 374.34),
	"78498": finances(39_000, 1560, 1470, 140, 1320, 160, 310),
	"78517": finances(26_000, 1450, 1330, 170, 640, 80, 390),
	"78551": finances(46_000, 1720, 1560, 215, 790, 100, 460),
	"78586": finances(51_000, 1400, 1340, 100, 1100, 140, 260),
	"78646": finances(85_000, 1830, 1640, 230, 860, 95, 540),
	"97411": finances(157_674, 1682.44, 1487.77, 268.54, 864.13, 100.85, 394.39),
	"97608": finances(18_237, 980.07, 876.41, 103.65, 222.14, 24.03, 168.28),
};

/** Demo data of municipal finances, served in place of the real provider. */
export class FakeMunicipalFinancesAdapter
	extends FakeCityDataLookupAdapter<MunicipalFinances>
	implements MunicipalFinancesPort
{
	public constructor() {
		super(SAMPLE);
	}
}
