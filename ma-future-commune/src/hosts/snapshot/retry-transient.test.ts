import { afterEach, describe, expect, test, vi } from "vitest";
import { createJsonClient, HttpError, lookupInBatches } from "../../adapters/http";
import { isTransientFailure, retryTransient } from "./retry-transient";

const unavailable = () => {
	return new HttpError("https://example.test", 503);
};

describe(isTransientFailure, () => {
	test("should recognize a temporary failure wrapped by an adapter", () => {
		expect(isTransientFailure(unavailable())).toBe(true);

		const wrapped = new Error("adapter", { cause: unavailable() });

		expect(isTransientFailure(wrapped)).toBe(true);
		expect(isTransientFailure(new HttpError("https://example.test", 404))).toBe(false);
		expect(isTransientFailure(new Error("boom"))).toBe(false);
	});
});

describe(retryTransient, () => {
	afterEach(() => {
		vi.useRealTimers();
		vi.restoreAllMocks();
	});

	test("should run the task again after a pause while the upstream is unavailable", async () => {
		const task = vi
			.fn<() => Promise<string>>()
			.mockRejectedValueOnce(unavailable())
			.mockRejectedValueOnce(unavailable())
			.mockResolvedValue("done");

		const sleep = vi.fn(async () => {
			/* Empty */
		});

		await expect(
			retryTransient(task, {
				delayMs: (attempt) => {
					return attempt * 100;
				},
				maxAttempts: 3,
				sleep,
			}),
		).resolves.toBe("done");

		expect(sleep.mock.calls).toStrictEqual([[100], [200]]);
	});

	test("should give up after the last attempt", async () => {
		const task = vi.fn<() => Promise<string>>().mockRejectedValue(unavailable());

		await expect(
			retryTransient(task, {
				delayMs: () => {
					return 0;
				},
				maxAttempts: 2,
				sleep: async () => {
					/* Empty */
				},
			}),
		).rejects.toBeInstanceOf(HttpError);

		expect(task).toHaveBeenCalledTimes(2);
	});

	test("should not retry a permanent failure", async () => {
		const task = vi.fn<() => Promise<string>>().mockRejectedValue(new Error("invalid data"));

		const sleep = vi.fn(async () => {
			/* Empty */
		});

		await expect(
			retryTransient(task, {
				delayMs: () => {
					return 0;
				},
				maxAttempts: 3,
				sleep,
			}),
		).rejects.toThrow("invalid data");

		expect(sleep).not.toHaveBeenCalled();
	});

	test("should restart a source after repeated HTML responses and keep successful records", async () => {
		vi.useFakeTimers();

		vi.spyOn(console, "warn").mockImplementation(() => {
			/* Empty */
		});

		const fetcher = vi.fn<typeof fetch>();
		const getJson = createJsonClient({ fetcher, retries: 0 });

		const cityCodes = Array.from({ length: 32 }, (_, index) => {
			return String(index);
		});

		for (const _ of cityCodes) {
			fetcher.mockResolvedValueOnce(new Response("<!DOCTYPE html><html>Maintenance</html>"));
		}

		const onRetry = vi.fn(() => {
			fetcher.mockReset();

			for (const _ of cityCodes) {
				fetcher.mockResolvedValueOnce(Response.json({ value: "recovered" }));
			}
		});

		const result = retryTransient(
			async () => {
				return lookupInBatches({
					batchSize: 1,
					cityCodes,
					fetchBatch: async ([code = ""]) => {
						return [[code, await getJson("https://example.test")]];
					},
					source: "Test API",
				});
			},
			{
				delayMs: () => {
					return 0;
				},
				maxAttempts: 2,
				onRetry,
				sleep: async () => {
					/* Empty */
				},
			},
		);

		await vi.runAllTimersAsync();
		await expect(result).resolves.toHaveProperty("size", cityCodes.length);
	});
});
