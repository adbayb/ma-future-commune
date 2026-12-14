import { describe, expect, test, vi } from "vitest";
import { EducationStatistics } from "../../hexagon/domain/education-statistics";
import { IncomeStatistics } from "../../hexagon/domain/income-statistics";
import { InseeMelodiEducationStatisticsAdapter } from "./insee-melodi-education-statistics-adapter";
import { InseeMelodiHousingStockAdapter } from "./insee-melodi-housing-stock-adapter";
import { InseeMelodiIncomeStatisticsAdapter } from "./insee-melodi-income-statistics-adapter";
import type { MelodiObservation, MelodiSource } from "./melodi";

const observation = (
	cityCode: string,
	year: number,
	dimensions: Record<string, string>,
	keyDimension: string,
	value: number,
): MelodiObservation => {
	return { key: dimensions[keyDimension] ?? "", cityCode, dimensions, value, year };
};

const education = (code: string, value: number, sex = "_T") => {
	return observation("44109", 2021, { EDUC: code, SEX: sex }, "EDUC", value);
};

describe("inseeMelodiIncomeStatistics", () => {
	test("should keep the latest period", async () => {
		const source = vi
			.fn<MelodiSource>()
			.mockResolvedValue([
				observation(
					"44109",
					2020,
					{ FILOSOFI_MEASURE: "MED_SL" },
					"FILOSOFI_MEASURE",
					22_000,
				),
				observation(
					"44109",
					2021,
					{ FILOSOFI_MEASURE: "MED_SL" },
					"FILOSOFI_MEASURE",
					23_500,
				),
				observation("44109", 2021, { FILOSOFI_MEASURE: "PR_MD60" }, "FILOSOFI_MEASURE", 17),
			]);

		const result = await new InseeMelodiIncomeStatisticsAdapter(source).findByCityCodes([
			"44109",
			"74010",
		]);

		expect(Object.fromEntries(result)).toStrictEqual({
			"44109": new IncomeStatistics({
				medianLivingStandard: 23_500,
				povertyRate: 17,
				year: 2021,
			}),
		});
	});
});

describe("inseeMelodiEducationStatistics", () => {
	test("should prefer total series and sum detailed levels", async () => {
		const source = vi
			.fn<MelodiSource>()
			.mockResolvedValue([
				education("001T100_RP", 10, "M"),
				education("001T100_RP", 30),
				education("200_RP", 5),
				education("300_RP", 15),
				education("350T351_RP", 20),
				education("500_RP", 10),
				education("600_RP", 10),
				education("700_RP", 10),
			]);

		const result = await new InseeMelodiEducationStatisticsAdapter(source).findByCityCodes([
			"44109",
		]);

		expect(result.get("44109")).toStrictEqual(
			new EducationStatistics({
				baccalaureate: 20,
				higherEducation: 30,
				noDiploma: 30,
				secondary: 20,
				year: 2021,
			}),
		);
	});
});

describe("inseeMelodiHousingStock", () => {
	test("should include occupied unfurnished social rentals for the census year", async () => {
		const source = vi
			.fn<MelodiSource>()
			.mockResolvedValueOnce([
				observation("78490", 2023, { OCS: "_T" }, "OCS", 100),
				observation("78490", 2023, { OCS: "DW_MAIN" }, "OCS", 90),
			])
			.mockResolvedValueOnce([
				observation("78490", 2023, { TSH: "100" }, "TSH", 50),
				observation("78490", 2023, { TSH: "221" }, "TSH", 20),
			])
			.mockResolvedValueOnce([observation("78490", 2023, { TDW: "1" }, "TDW", 40)]);

		const result = await new InseeMelodiHousingStockAdapter(source).findByCityCodes(["78490"]);

		expect(result.get("78490")?.socialRented).toBe(20);
		expect(source.mock.calls[1]?.[0].filters.TSH).toContain("221");
	});
});
