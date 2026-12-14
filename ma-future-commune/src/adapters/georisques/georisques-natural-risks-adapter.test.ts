import { afterEach, describe, expect, test, vi } from "vitest";
import { HttpError, HttpTransportError } from "../http";
import { GeorisquesNaturalRisksAdapter } from "./georisques-natural-risks-adapter";

const stubClayRisk = (clayRisk: Record<string, unknown>) => {
	// Every endpoint gets the same body: only the risk report carries `risquesNaturels`.
	return vi.fn().mockResolvedValue({
		data: [],
		results: 0,
		risquesNaturels: { retraitGonflementArgile: clayRisk },
		total_pages: 0,
	});
};

describe("georisquesNaturalRisks with a stubbed API", () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	test.each([
		new HttpError(
			"https://georisques.gouv.fr/api/v1/resultats_rapport_risque?code_insee=98611",
			404,
		),
		new HttpTransportError(
			"https://georisques.gouv.fr/api/v1/resultats_rapport_risque?code_insee=98611",
			new TypeError("fetch failed"),
		),
	])("should retain other communes when the risk report is unavailable: %s", async (cause) => {
		const warning = vi.spyOn(console, "warn").mockImplementation(() => {
			/* Empty */
		});

		const getJson = vi
			.fn()
			.mockResolvedValueOnce({ data: [] })
			.mockResolvedValueOnce({ data: [] })
			.mockResolvedValueOnce({ data: [] })
			.mockResolvedValueOnce({ data: [], results: 0, total_pages: 0 })
			.mockRejectedValueOnce(cause)
			.mockResolvedValueOnce({ data: [] })
			.mockResolvedValueOnce({ data: [{ zone_sismicite: "3" }] })
			.mockResolvedValueOnce({ data: [{ classe_potentiel: 2 }] })
			.mockResolvedValueOnce({ data: [], results: 0, total_pages: 0 })
			.mockResolvedValueOnce({
				risquesNaturels: { retraitGonflementArgile: { present: false } },
			});

		const result = await new GeorisquesNaturalRisksAdapter(getJson).findByCityCodes([
			"98611",
			"44109",
		]);

		expect(result.has("98611")).toBe(false);

		expect(result.get("44109")).toMatchObject({
			clayShrinkSwellExposure: "none",
			naturalDisasterCount: 0,
			radonPotential: 2,
			seismicZone: 3,
		});

		expect(warning).toHaveBeenCalledWith(
			`[Géorisques] Data unavailable for 98611: ${cause.message}`,
		);
	});

	test("should omit a commune with incomplete disaster pagination", async () => {
		const warning = vi.spyOn(console, "warn").mockImplementation(() => {
			/* Empty */
		});

		const getJson = vi.fn().mockResolvedValue({ data: [], results: 1, total_pages: 101 });

		await expect(
			new GeorisquesNaturalRisksAdapter(getJson).findByCityCodes(["44109"]),
		).resolves.toStrictEqual(new Map());

		expect(warning).toHaveBeenCalledWith(
			"[Géorisques] Unexpected failure for 44109:",
			expect.any(Error),
		);
	});

	test("should collect and order all disaster records across pages", async () => {
		const getJson = vi
			.fn()
			.mockResolvedValueOnce({ data: [] })
			.mockResolvedValueOnce({ data: [] })
			.mockResolvedValueOnce({ data: [] })
			.mockResolvedValueOnce({
				data: [{ date_debut_evt: "01/01/1983", libelle_risque_jo: "Inondation" }],
				results: 2,
				total_pages: 2,
			})
			.mockResolvedValueOnce({ risquesNaturels: {} })
			.mockResolvedValueOnce({
				data: [{ date_debut_evt: "02/03/2022", libelle_risque_jo: "Sécheresse" }],
			});

		const result = await new GeorisquesNaturalRisksAdapter(getJson).findByCityCodes(["78490"]);

		expect(result.get("78490")?.naturalDisasterEvents).toStrictEqual([
			{ date: "02/03/2022", hazard: "Sécheresse" },
			{ date: "01/01/1983", hazard: "Inondation" },
		]);
	});

	test.each([
		["Risque Existant - important", "high"],
		["Risque Existant - modéré", "medium"],
		["Risque Existant - faible", "low"],
	])("should map the clay shrinkage status %s", async (status, exposure) => {
		const getJson = stubClayRisk({ libelleStatutCommune: status, present: true });
		const result = await new GeorisquesNaturalRisksAdapter(getJson).findByCityCodes(["44109"]);

		expect(result.get("44109")?.clayShrinkSwellExposure).toBe(exposure);
	});

	test("should report no clay shrinkage exposure when the risk is absent", async () => {
		const getJson = stubClayRisk({ present: false });
		const result = await new GeorisquesNaturalRisksAdapter(getJson).findByCityCodes(["44109"]);

		expect(result.get("44109")?.clayShrinkSwellExposure).toBe("none");
	});
});
