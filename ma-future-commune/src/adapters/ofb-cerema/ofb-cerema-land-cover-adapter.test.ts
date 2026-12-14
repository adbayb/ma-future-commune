import { describe, expect, test, vi } from "vitest";
import { LandCover } from "../../hexagon/domain/land-cover";
import { OfbCeremaLandCoverAdapter } from "./ofb-cerema-land-cover-adapter";

// Real rows of the OFB geoserver (WFS as CSV): overseas communes have no area.
const LAND_COVER_CSV = `FID,insee_com,s1,s2,s3,s4,s5,id
ref_omon_ocs_niv1_com_2018_aee_pol_3857.1688,21010,292564.286345,2096772.464635,1563.494904,,,1688
ref_omon_ocs_niv1_com_2018_aee_pol_3857.739,97411,,,,,,739
ref_omon_ocs_niv1_com_2018_aee_pol_3857.19997,01001,577505.434327,11384791.78423,3775578.265498,,,19997
`;

const ANNUAL_HEADERS = [
	"naf09art10",
	"naf13art14",
	"naf14art15",
	"naf15art16",
	"naf16art17",
	"naf17art18",
	"naf18art19",
	"naf19art20",
	"naf20art21",
	"naf21art22",
	"naf22art23",
	"naf23art24",
	"naf09art24",
];

// Real values of the Cerema file for L'Abergement-Clemenciat, reduced to the consumption columns.
const CONSUMPTION_CSV = `${["idcom", ...ANNUAL_HEADERS].join(";")}
"01001";8324;0;0;857;1718;3580;2721;0;15955;15699;1646;2500;70011
"21010";1200;100;100;100;100;100;100;100;100;100;100;100;2400
`;

describe(OfbCeremaLandCoverAdapter, () => {
	test("should merge land use areas and the consumption of the last ten years", async () => {
		// The adapter downloads the land cover file first, then the consumption one.
		const getText = vi
			.fn()
			.mockResolvedValueOnce(LAND_COVER_CSV)
			.mockResolvedValueOnce(CONSUMPTION_CSV);

		const result = await new OfbCeremaLandCoverAdapter(getText).findByCityCodes([
			"01001",
			"21010",
			"97411",
			"99999",
		]);

		expect(result.get("01001")).toStrictEqual(
			new LandCover({
				agriculturalHectares: 1138.5,
				artificialisedHectares: 57.8,
				consumption: { firstYear: 2014, hectares: 4.5, lastYear: 2024 },
				naturalHectares: 377.6,
				waterHectares: 0,
				year: 2018,
			}),
		);

		expect(result.get("21010")).toStrictEqual(
			new LandCover({
				agriculturalHectares: 209.7,
				artificialisedHectares: 29.3,
				consumption: { firstYear: 2014, hectares: 0.1, lastYear: 2024 },
				naturalHectares: 0.2,
				waterHectares: 0,
				year: 2018,
			}),
		);

		expect(result.has("97411")).toBe(false);
		expect(result.has("99999")).toBe(false);
		expect(getText).toHaveBeenCalledTimes(2);
	});

	test("should omit the consumption when the commune is missing from its file", async () => {
		const getText = vi
			.fn()
			.mockResolvedValueOnce(LAND_COVER_CSV)
			.mockResolvedValueOnce("idcom;naf23art24\n");

		const result = await new OfbCeremaLandCoverAdapter(getText).findByCityCodes(["01001"]);

		expect(result.get("01001")?.consumption).toBeUndefined();
	});
});
