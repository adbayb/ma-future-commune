import { describe, expect, test, vi } from "vitest";
import { HttpError } from "../http";
import { SdesSitadelBuildingPermitsAdapter } from "./sdes-sitadel-building-permits";

const HEADER = '"ANNEE";"MOIS";"CODE_INSEE";"TYPE_LGT";"LOG_AUT";"LOG_COM";"SDP_AUT";"SDP_COM"';

// Real rows of the 2025 file, shortened to the months that carry values.
const csvOf = (year: number, months: number) => {
	const rows = Array.from({ length: months }, (_, index) => {
		const month = String(index + 1).padStart(2, "0");

		return [
			`"${year}";"${month}";"44109";"Tous Logements";100;110;7000;7500`,
			`"${year}";"${month}";"44109";"Collectif";90;100;6000;6500`,
			`"${year}";"${month}";"21010";"Tous Logements";0;0;0;0`,
			`"${year}";"${month}";"21010";"Collectif";0;0;0;0`,
			`"${year}";"${month}";"99999";"Tous Logements";5;5;500;500`,
		];
	}).flat();

	return rows.join("\n");
};

describe("sdes building permits adapter", () => {
	test("should sum the months of each full year and ignores unrequested communes", async () => {
		const getText = vi
			.fn()
			.mockResolvedValue(`${HEADER}\n${csvOf(2025, 12)}\n${csvOf(2024, 12)}`);

		const adapter = new SdesSitadelBuildingPermitsAdapter(getText, () => {
			return new Date("2026-12-13");
		});

		const result = await adapter.findByCityCodes(["44109", "21010"]);

		expect(getText).toHaveBeenCalledWith(expect.stringContaining("ANNEE=in%3A2021%2C2022"));

		expect(result.get("44109")?.years).toStrictEqual([
			{
				authorisedCollectiveDwellings: 1080,
				authorisedDwellings: 1200,
				startedDwellings: 1320,
				year: 2024,
			},
			{
				authorisedCollectiveDwellings: 1080,
				authorisedDwellings: 1200,
				startedDwellings: 1320,
				year: 2025,
			},
		]);

		expect(result.get("21010")?.years[0]?.authorisedDwellings).toBe(0);
		expect(result.has("99999")).toBe(false);
	});

	test("should drop incomplete years", async () => {
		const getText = vi
			.fn()
			.mockResolvedValue(`${HEADER}\n${csvOf(2025, 12)}\n${csvOf(2024, 6)}`);

		const adapter = new SdesSitadelBuildingPermitsAdapter(getText, () => {
			return new Date("2026-12-13");
		});

		const result = await adapter.findByCityCodes(["44109"]);

		expect(
			result.get("44109")?.years.map(({ year }) => {
				return year;
			}),
		).toStrictEqual([2025]);
	});

	test("should use the previous published vintage while the latest is embargoed", async () => {
		const getText = vi
			.fn()
			.mockRejectedValueOnce(new HttpError("csv", 400))
			.mockResolvedValueOnce(
				JSON.stringify({
					date_diffusion: "2026-12-30T07:45:00.000Z",
					next_millesime_href:
						"https://www.statistiques.developpement-durable.gouv.fr/catalogue?datafileMillesime=2026-11",
				}),
			)
			.mockResolvedValueOnce(`${HEADER}\n${csvOf(2025, 12)}`);

		const adapter = new SdesSitadelBuildingPermitsAdapter(getText, () => {
			return new Date("2026-12-28");
		});

		const result = await adapter.findByCityCodes(["44109"]);

		expect(result.get("44109")?.years[0]?.authorisedDwellings).toBe(1200);
		expect(getText).toHaveBeenLastCalledWith(expect.stringContaining("millesime=2026-11"));
	});

	test.each([
		{
			date_diffusion: "2026-12-27T07:45:00.000Z",
			next_millesime_href: "https://example.com/?datafileMillesime=2026-11",
		},
		{
			date_diffusion: "2026-12-30T07:45:00.000Z",
			next_millesime_href: "https://example.com/?datafileMillesime=invalid",
		},
		{ date_diffusion: "2026-12-30T07:45:00.000Z" },
	])("should not hide a 400 without an available previous vintage: %o", async (metadata) => {
		const failure = new HttpError("csv", 400);

		const getText = vi
			.fn()
			.mockRejectedValueOnce(failure)
			.mockResolvedValueOnce(JSON.stringify(metadata));

		const adapter = new SdesSitadelBuildingPermitsAdapter(getText, () => {
			return new Date("2026-12-28");
		});

		await expect(adapter.findByCityCodes(["44109"])).rejects.toHaveProperty("cause", failure);
		expect(getText).toHaveBeenCalledTimes(2);
	});

	test("should not fall back on other HTTP errors", async () => {
		const failure = new HttpError("csv", 403);
		const getText = vi.fn().mockRejectedValue(failure);
		const adapter = new SdesSitadelBuildingPermitsAdapter(getText);

		await expect(adapter.findByCityCodes(["44109"])).rejects.toHaveProperty("cause", failure);
	});
});
