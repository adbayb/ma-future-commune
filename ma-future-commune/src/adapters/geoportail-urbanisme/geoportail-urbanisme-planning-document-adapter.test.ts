import { afterEach, describe, expect, test, vi } from "vitest";
import { PlanningDocument } from "../../hexagon/domain/planning-document";
import { createJsonClient, HttpError } from "../http";
import { GeoportailUrbanismePlanningDocumentAdapter } from "./geoportail-urbanisme-planning-document-adapter";

const missingGrid = (grid: string) => {
	return {
		code: 400,
		error: "Bad Request",
		message: "Validation failed",
		violations: [
			{ message: `La valeur "${grid}" n'existe pas dans la table Grid.`, property: "grid" },
		],
	};
};

describe("géoportail planning documents", () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	test("should leave the document unavailable when the intercommunality is absent from the grid", async () => {
		const missing = missingGrid("200071785");

		const getGpuJson = createJsonClient({
			fetcher: vi
				.fn<typeof fetch>()
				.mockResolvedValueOnce(Response.json([]))
				.mockResolvedValueOnce(Response.json(missing, { status: 400 })),
		});

		const adapter = new GeoportailUrbanismePlanningDocumentAdapter({
			getGeoJson: vi.fn().mockResolvedValue({ codeEpci: "200071785" }),
			getGpuJson,
		});

		await expect(adapter.findByCityCodes(["02001"])).resolves.toStrictEqual(new Map());
	});

	test("should inspect one missing-grid error shared by communes of the same intercommunality", async () => {
		// The checkpointing client deduplicates in-flight URLs, so concurrent callers share one error.
		const shared = new HttpError("https://www.geoportail-urbanisme.gouv.fr/api/document", 400, {
			body: JSON.stringify(missingGrid("200071785")),
		});

		const adapter = new GeoportailUrbanismePlanningDocumentAdapter({
			getGeoJson: vi.fn().mockResolvedValue({ codeEpci: "200071785" }),
			getGpuJson: vi
				.fn()
				.mockResolvedValueOnce([])
				.mockResolvedValueOnce([])
				.mockRejectedValue(shared),
		});

		await expect(adapter.findByCityCodes(["02001", "02002"])).resolves.toStrictEqual(new Map());
	});

	test("should still look up the intercommunality when the commune is absent from the grid", async () => {
		const missing = missingGrid("02001");

		const getGpuJson = createJsonClient({
			fetcher: vi
				.fn<typeof fetch>()
				.mockResolvedValueOnce(Response.json(missing, { status: 400 }))
				.mockResolvedValueOnce(
					Response.json([{ originalName: "200071785_PLUi_20250101", type: "PLUi" }]),
				),
		});

		const adapter = new GeoportailUrbanismePlanningDocumentAdapter({
			getGeoJson: vi.fn().mockResolvedValue({ codeEpci: "200071785" }),
			getGpuJson,
		});

		const result = await adapter.findByCityCodes(["02001"]);

		expect(result.get("02001")).toStrictEqual(
			new PlanningDocument({
				approvalDate: "2025-01-01",
				kind: "PLUi",
			}),
		);
	});

	test.each([
		["another validation error", Response.json({ message: "Invalid status" }, { status: 400 })],
		["a different missing grid", Response.json(missingGrid("99999"), { status: 400 })],
		[
			"multiple validation errors",
			Response.json(
				{
					...missingGrid("02001"),
					violations: [
						...missingGrid("02001").violations,
						{ message: "Invalid status", property: "status" },
					],
				},
				{ status: 400 },
			),
		],
		["malformed JSON", new Response("not JSON", { status: 400 })],
	])("should report %s as an unexpected failure", async (_scenario, response) => {
		const warning = vi.spyOn(console, "warn").mockImplementation(() => {
			/* Empty */
		});

		const adapter = new GeoportailUrbanismePlanningDocumentAdapter({
			getGeoJson: vi.fn(),
			getGpuJson: createJsonClient({
				fetcher: vi.fn<typeof fetch>().mockResolvedValue(response),
				retries: 0,
			}),
		});

		await expect(adapter.findByCityCodes(["02001"])).resolves.toStrictEqual(new Map());

		expect(warning).toHaveBeenCalledWith(
			"[Géoportail de l'urbanisme] Unexpected failure for 02001:",
			expect.objectContaining({ status: response.status }),
			expect.stringContaining("Response body:"),
		);
	});

	test("should mark an exhausted server failure as unavailable rather than infer an RNU document", async () => {
		const warning = vi.spyOn(console, "warn").mockImplementation(() => {
			/* Empty */
		});

		const response = new Response("unavailable", { status: 503 });

		const adapter = new GeoportailUrbanismePlanningDocumentAdapter({
			getGeoJson: vi.fn(),
			getGpuJson: createJsonClient({
				fetcher: vi.fn<typeof fetch>().mockResolvedValue(response),
				retries: 0,
			}),
		});

		await expect(adapter.findByCityCodes(["02001"])).resolves.toStrictEqual(new Map());

		expect(warning).toHaveBeenCalledWith(
			expect.stringContaining("Data unavailable for 02001: HTTP 503"),
		);
	});
});
