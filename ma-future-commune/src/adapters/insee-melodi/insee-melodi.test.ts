import { describe, expect, test, vi } from "vitest";
import { createJsonClient, HttpError } from "../http";
import { InseeMelodiEducationStatisticsAdapter } from "./education-statistics-adapter";
import { InseeMelodiHousingStockAdapter } from "./housing-stock-adapter";
import { InseeMelodiIncomeStatisticsAdapter } from "./income-statistics-adapter";
import { createMelodiApiSource, fetchMelodiObservations } from "./melodi";

const observation = (geo: string, year: string, dimensions: object, value: null | number) => {
	return {
		dimensions: { GEO: `2025-COM-${geo}`, TIME_PERIOD: year, ...dimensions },
		measures: { OBS_VALUE_NIVEAU: { value } },
	};
};

const education = (code: string, value: number, sex = "_T") => {
	return observation("44109", "2021", { EDUC: code, SEX: sex }, value);
};

describe("melodi pagination", () => {
	test("should exclude unrecognized communes and retain other results", async () => {
		const income = observation("44109", "2021", { FILOSOFI_MEASURE: "MED_SL" }, 23_500);

		const getJson = createJsonClient({
			fetcher: vi
				.fn<typeof fetch>()
				.mockResolvedValueOnce(
					new Response("Aucun territoire trouvé pour COM-98611-2026", { status: 400 }),
				)
				.mockResolvedValueOnce(
					new Response("Aucun territoire trouvé pour COM-98612-2026", { status: 400 }),
				)
				.mockResolvedValueOnce(
					Response.json({
						observations: [income],
					}),
				),
		});

		const result = await new InseeMelodiIncomeStatisticsAdapter(
			createMelodiApiSource(getJson),
		).findByCityCodes(["98611", "44109", "98612"]);

		expect(result.get("44109")?.medianLivingStandard).toBe(23_500);
		expect(result.has("98611")).toBe(false);
		expect(result.has("98612")).toBe(false);
	});

	test("should return no observations when all requested communes are unrecognized", async () => {
		const getJson = createJsonClient({
			fetcher: vi
				.fn<typeof fetch>()
				.mockResolvedValue(
					new Response("Aucun territoire trouvé pour COM-98611-2026", { status: 400 }),
				),
		});

		await expect(
			fetchMelodiObservations(getJson, {
				cityCodes: ["98611"],
				dataset: "DS_FILOSOFI_CC",
				filters: {},
				keyDimension: "FILOSOFI_MEASURE",
			}),
		).resolves.toStrictEqual([]);
	});

	test("should restart pagination after excluding a commune without duplicating earlier pages", async () => {
		const firstPage = {
			observations: [observation("44109", "2020", { FILOSOFI_MEASURE: "MED_SL" }, 22_000)],
			paging: { next: "?page=2" },
		};

		const error = new HttpError("https://api.insee.fr/melodi/data/test?page=2", 400, {
			body: "Aucun territoire trouvé pour COM-98611-2026",
		});

		const getJson = vi
			.fn()
			.mockResolvedValueOnce(firstPage)
			.mockRejectedValueOnce(error)
			.mockResolvedValueOnce(firstPage)
			.mockResolvedValueOnce({
				observations: [
					observation("44109", "2021", { FILOSOFI_MEASURE: "MED_SL" }, 23_500),
				],
			});

		const result = await fetchMelodiObservations(getJson, {
			cityCodes: ["44109", "98611"],
			dataset: "DS_FILOSOFI_CC",
			filters: {},
			keyDimension: "FILOSOFI_MEASURE",
		});

		expect(
			result.map(({ year }) => {
				return year;
			}),
		).toStrictEqual([2020, 2021]);

		expect(getJson.mock.calls[2]?.[0]).toBe(
			"https://api.insee.fr/melodi/data/DS_FILOSOFI_CC?GEO=COM-44109",
		);
	});

	test("should not query the entire dataset when no communes are requested", async () => {
		const getJson = vi.fn();

		await expect(
			fetchMelodiObservations(getJson, {
				cityCodes: [],
				dataset: "DS_FILOSOFI_CC",
				filters: {},
				keyDimension: "FILOSOFI_MEASURE",
			}),
		).resolves.toStrictEqual([]);

		expect(getJson).not.toHaveBeenCalled();
	});

	test.each([
		"Aucun territoire trouvé pour COM-99999-2026",
		"Aucun territoire trouvé pour COM-98611-2026; invalid filter",
		"Invalid request",
	])("should reject an unrelated error: %s", async (message) => {
		const error = new HttpError("https://api.insee.fr/melodi/data/test", 400, {
			body: message,
		});

		const getJson = vi.fn().mockRejectedValue(error);

		await expect(
			fetchMelodiObservations(getJson, {
				cityCodes: ["98611", "44109"],
				dataset: "DS_FILOSOFI_CC",
				filters: {},
				keyDimension: "FILOSOFI_MEASURE",
			}),
		).rejects.toBe(error);
	});

	test("should reject a malformed successful response", async () => {
		await expect(
			fetchMelodiObservations(vi.fn().mockResolvedValue({}), {
				cityCodes: ["44109"],
				dataset: "DS_FILOSOFI_CC",
				filters: {},
				keyDimension: "FILOSOFI_MEASURE",
			}),
		).rejects.toThrow("invalid observations");
	});

	test("should reject incomplete results when pagination exceeds its limit", async () => {
		const getJson = vi.fn().mockResolvedValue({
			observations: [],
			paging: { next: "?page=next" },
		});

		await expect(
			fetchMelodiObservations(getJson, {
				cityCodes: ["44109"],
				dataset: "DS_FILOSOFI_CC",
				filters: {},
				keyDimension: "FILOSOFI_MEASURE",
			}),
		).rejects.toThrow("pagination exceeds 50 pages");

		expect(getJson).toHaveBeenCalledTimes(50);
	});
});

describe("inseeMelodiIncomeStatistics with a stubbed API", () => {
	test("should keep the latest period and follow paging", async () => {
		const getJson = vi
			.fn()
			.mockResolvedValueOnce({
				observations: [
					observation("44109", "2020", { FILOSOFI_MEASURE: "MED_SL" }, 22_000),
					observation("44109", "2021", { FILOSOFI_MEASURE: "MED_SL" }, 23_500),
				],
				paging: { next: "https://api.insee.fr/melodi/data/DS_FILOSOFI_CC?page=2" },
			})
			.mockResolvedValueOnce({
				observations: [
					observation("44109", "2021", { FILOSOFI_MEASURE: "PR_MD60" }, 17),
					// oxlint-disable-next-line unicorn/no-null -- Statistical secrecy is returned as `null`.
					observation("74010", "2021", { FILOSOFI_MEASURE: "MED_SL" }, null),
				],
				paging: { isLast: true },
			});

		const result = await new InseeMelodiIncomeStatisticsAdapter(
			createMelodiApiSource(getJson),
		).findByCityCodes(["44109", "74010"]);

		expect(getJson.mock.calls[0]?.[0]).toBe(
			"https://api.insee.fr/melodi/data/DS_FILOSOFI_CC?GEO=COM-44109&GEO=COM-74010&FILOSOFI_MEASURE=MED_SL&FILOSOFI_MEASURE=PR_MD60",
		);

		expect(Object.fromEntries(result)).toStrictEqual({
			"44109": { medianLivingStandard: 23_500, povertyRate: 17, year: 2021 },
		});
	});

	test("should reject a systematically failing source", async () => {
		vi.spyOn(console, "warn").mockImplementation(() => {
			/* Empty */
		});

		const getJson = vi.fn().mockRejectedValue(new Error("HTTP 503"));

		const cityCodes = Array.from({ length: 1000 }, (_, index) => {
			return String(index).padStart(5, "0");
		});

		await expect(
			new InseeMelodiIncomeStatisticsAdapter(createMelodiApiSource(getJson)).findByCityCodes(
				cityCodes,
			),
		).rejects.toThrow("[INSEE Melodi (Filosofi)] Failed");
	});
});

describe("inseeMelodiEducationStatistics with a stubbed API", () => {
	test("should prefer total series and sum detailed levels", async () => {
		const getJson = vi.fn().mockResolvedValue({
			observations: [
				education("001T100_RP", 10, "M"),
				education("001T100_RP", 30),
				education("200_RP", 5),
				education("300_RP", 15),
				education("350T351_RP", 20),
				education("500_RP", 10),
				education("600_RP", 10),
				education("700_RP", 10),
			],
		});

		const result = await new InseeMelodiEducationStatisticsAdapter(
			createMelodiApiSource(getJson),
		).findByCityCodes(["44109"]);

		expect(result.get("44109")).toStrictEqual({
			baccalaureate: 20,
			higherEducation: 30,
			noDiploma: 30,
			secondary: 20,
			year: 2021,
		});
	});
});

describe("inseeMelodiHousingStock with a stubbed API", () => {
	test("should include occupied unfurnished social rentals for the census year", async () => {
		const getJson = vi
			.fn()
			.mockResolvedValueOnce({
				observations: [
					observation("78490", "2023", { OCS: "_T" }, 100),
					observation("78490", "2023", { OCS: "DW_MAIN" }, 90),
				],
			})
			.mockResolvedValueOnce({
				observations: [
					observation("78490", "2023", { TSH: "100" }, 50),
					observation("78490", "2023", { TSH: "221" }, 20),
				],
			})
			.mockResolvedValueOnce({
				observations: [observation("78490", "2023", { TDW: "1" }, 40)],
			});

		const result = await new InseeMelodiHousingStockAdapter(
			createMelodiApiSource(getJson),
		).findByCityCodes(["78490"]);

		expect(result.get("78490")?.socialRented).toBe(20);

		expect(new URL(String(getJson.mock.calls[1]?.[0])).searchParams.getAll("TSH")).toContain(
			"221",
		);
	});
});
