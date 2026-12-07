import { afterEach, describe, expect, test, vi } from "vitest";
import { HttpError, HttpTransportError } from "./http-client";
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

	test.each([
		new HttpTransportError("https://example.test", new TypeError("fetch failed")),
		new HttpError("https://example.test", 429),
		new HttpError("https://example.test", 503),
	])(
		"should omit an exhausted transient batch without multiplying retries: %s",
		async (cause) => {
			const warning = vi.spyOn(console, "warn").mockImplementation(() => {
				/* Empty */
			});

			const fetchBatch = vi
				.fn()
				.mockRejectedValueOnce(cause)
				.mockResolvedValueOnce([["74010", "Annecy"]]);

			const result = await lookupInBatches({
				batchSize: 2,
				cityCodes: ["44109", "98611", "74010"],
				fetchBatch,
				source: "Test API",
			});

			expect(result).toStrictEqual(new Map([["74010", "Annecy"]]));
			expect(fetchBatch.mock.calls).toStrictEqual([[["44109", "98611"]], [["74010"]]]);

			expect(warning).toHaveBeenCalledWith(
				`[Test API] Data unavailable for 44109, 98611: ${cause.message}`,
			);
		},
	);

	test.each([
		new HttpError("https://example.test/export.csv", 404),
		new HttpError("https://example.test/export.csv", 503),
		new HttpTransportError("https://example.test/export.csv", new TypeError("fetch failed")),
	])("should reject unavailable shared exports without splitting: %s", async (cause) => {
		const fetchBatch = vi.fn().mockRejectedValue(cause);

		await expect(
			lookupInBatches({
				batchSize: 3,
				cityCodes: ["44109", "98611", "74010"],
				fetchBatch,
				missingRecords: "reject",
				source: "National export",
			}),
		).rejects.toHaveProperty("cause", cause);

		expect(fetchBatch.mock.calls).toStrictEqual([[["44109", "98611", "74010"]]]);
	});

	test.each([400, 401, 403])(
		"should omit a commune failing with HTTP %i within the failure budget",
		async (status) => {
			const warning = vi.spyOn(console, "warn").mockImplementation(() => {
				/* Empty */
			});

			const error = new HttpError("https://example.test/98611", status);

			const fetchBatch = vi
				.fn()
				.mockResolvedValueOnce([["44109", "value"]])
				.mockRejectedValueOnce(error)
				.mockResolvedValueOnce([["74010", "value"]]);

			const result = await lookupInBatches({
				batchSize: 1,
				cityCodes: ["44109", "98611", "74010"],
				fetchBatch,
				source: "Test API",
			});

			expect(result).toStrictEqual(
				new Map([
					["44109", "value"],
					["74010", "value"],
				]),
			);

			expect(warning).toHaveBeenCalledWith("[Test API] Unexpected failure for 98611:", error);
		},
	);

	test("should isolate an unexpected failure inside a larger batch", async () => {
		vi.spyOn(console, "warn").mockImplementation(() => {
			/* Empty */
		});

		const unusable = new TypeError("Body is unusable");

		const fetchBatch = vi
			.fn()
			.mockRejectedValueOnce(unusable)
			.mockResolvedValueOnce([["44109", "value"]])
			.mockRejectedValueOnce(unusable)
			.mockRejectedValueOnce(unusable)
			.mockResolvedValueOnce([["74010", "value"]]);

		const result = await lookupInBatches({
			batchSize: 3,
			cityCodes: ["44109", "98611", "74010"],
			fetchBatch,
			source: "Test API",
		});

		expect([...result.keys()]).toStrictEqual(["44109", "74010"]);
	});

	test.each([new SyntaxError("Malformed source"), new TypeError("Programming error")])(
		"should reject systematic unexpected failures beyond the budget: %s",
		async (cause) => {
			vi.spyOn(console, "warn").mockImplementation(() => {
				/* Empty */
			});

			const cityCodes = Array.from({ length: 50 }, (_, index) => {
				return String(index);
			});

			await expect(
				lookupInBatches({
					batchSize: 1,
					cityCodes,
					fetchBatch: vi.fn().mockRejectedValue(cause),
					source: "Test API",
				}),
			).rejects.toHaveProperty("cause.cause", cause);
		},
	);

	test("should stop a sustained source outage instead of retrying every remaining commune", async () => {
		vi.spyOn(console, "warn").mockImplementation(() => {
			/* Empty */
		});

		const cityCodes = Array.from({ length: 100 }, (_, index) => {
			return String(index);
		});

		const fetchBatch = vi.fn().mockRejectedValue(new HttpError("https://example.test", 503));

		await expect(
			lookupInBatches({
				batchSize: 1,
				cityCodes,
				fetchBatch,
				source: "Test API",
			}),
		).rejects.toHaveProperty(
			"cause.message",
			"[Test API] Repeated transient failures; source unavailable",
		);

		expect(fetchBatch).not.toHaveBeenCalledWith(["99"]);
	});
});
