import { afterEach, describe, expect, test, vi } from "vitest";
import { HttpError } from "./http-client";
import { lookupInBatches } from "./lookup-in-batches";

describe("batch lookup recovery", () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	test("should isolate missing records without losing valid records from the same batch", async () => {
		const warning = vi.spyOn(console, "warn").mockImplementation(() => {
			/* Empty */
		});

		const missing = new HttpError("https://example.test/98611", 404);

		const fetchBatch = vi
			.fn()
			.mockRejectedValueOnce(missing)
			.mockResolvedValueOnce([["44109", "Nantes"]])
			.mockRejectedValueOnce(missing)
			.mockRejectedValueOnce(missing)
			.mockResolvedValueOnce([["74010", "Annecy"]]);

		const result = await lookupInBatches({
			batchSize: 3,
			cityCodes: ["44109", "98611", "74010"],
			fetchBatch,
			source: "Test API",
		});

		expect(result).toStrictEqual(
			new Map([
				["44109", "Nantes"],
				["74010", "Annecy"],
			]),
		);

		expect(fetchBatch.mock.calls).toStrictEqual([
			[["44109", "98611", "74010"]],
			[["44109"]],
			[["98611", "74010"]],
			[["98611"]],
			[["74010"]],
		]);

		expect(warning).toHaveBeenCalledWith(
			"[Test API] Data unavailable for 98611: HTTP 404 on https://example.test/98611",
		);
	});

	test("should finish later batches after missing records", async () => {
		vi.spyOn(console, "warn").mockImplementation(() => {
			/* Empty */
		});

		const cityCodes = Array.from({ length: 20 }, (_, index) => {
			return String(index);
		});

		const fetchBatch = vi
			.fn()
			.mockRejectedValueOnce(new HttpError("https://example.test/0", 404))
			.mockResolvedValue([["healthy", "value"]]);

		const result = await lookupInBatches({
			batchSize: 1,
			cityCodes,
			fetchBatch,
			source: "Test API",
		});

		expect(result.get("healthy")).toBe("value");
		expect(fetchBatch).toHaveBeenCalledWith(["19"]);
	});

	test.each([400, 401, 403, 429, 503])(
		"should propagate HTTP %i with its cause",
		async (status) => {
			const error = new HttpError("https://example.test", status);

			await expect(
				lookupInBatches({
					batchSize: 2,
					cityCodes: ["44109", "98611"],
					fetchBatch: vi.fn().mockRejectedValue(error),
					source: "Test API",
				}),
			).rejects.toHaveProperty("cause", error);
		},
	);

	test("should reject missing shared exports without splitting or repeatedly downloading them", async () => {
		const error = new HttpError("https://example.test/export.csv", 404);
		const fetchBatch = vi.fn().mockRejectedValue(error);

		await expect(
			lookupInBatches({
				batchSize: 3,
				cityCodes: ["44109", "98611", "74010"],
				fetchBatch,
				missingRecords: "reject",
				source: "National export",
			}),
		).rejects.toHaveProperty("cause", error);

		expect(fetchBatch.mock.calls).toStrictEqual([[["44109", "98611", "74010"]]]);
	});
});
