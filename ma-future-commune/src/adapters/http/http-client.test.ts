import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import {
	createBytesClient,
	createJsonClient,
	createTextClient,
	HttpTransportError,
	isTransientHttpError,
} from "./http-client";

const failedBody = () => {
	return new Response(
		new ReadableStream({
			start(controller) {
				controller.error(new TypeError("terminated"));
			},
		}),
	);
};

const captureFailure = async (request: Promise<unknown>): Promise<unknown> => {
	try {
		await request;
	} catch (error) {
		return error;
	}

	throw new Error("Expected the request to reject");
};

describe("shared HTTP retry boundaries", () => {
	beforeEach(() => {
		vi.useFakeTimers();
	});

	afterEach(() => {
		vi.useRealTimers();
		vi.restoreAllMocks();
	});

	test("should retry ECONNRESET and preserve the exhausted cause", async () => {
		const reset = Object.assign(new Error("read ECONNRESET"), { code: "ECONNRESET" });
		const failure = new TypeError("fetch failed", { cause: reset });
		const fetcher = vi.fn<typeof fetch>().mockRejectedValue(failure);
		const getJson = createJsonClient({ fetcher, retries: 2 });
		const request = captureFailure(getJson("https://example.test"));

		await vi.runAllTimersAsync();

		const cause = await request;

		expect(cause).toMatchObject({ name: "HttpTransportError", cause: failure });

		expect(
			fetcher.mock.calls.map(([url]) => {
				return url;
			}),
		).toStrictEqual(["https://example.test", "https://example.test", "https://example.test"]);
	});

	test.each([createJsonClient, createTextClient, createBytesClient])(
		"should retry response-body connection resets for %s",
		async (createClient) => {
			const fetcher = vi
				.fn<typeof fetch>()
				.mockResolvedValueOnce(failedBody())
				.mockResolvedValueOnce(new Response('"recovered"'));

			const request = createClient({ fetcher })("https://example.test");

			await vi.runAllTimersAsync();
			await expect(request).resolves.toBeDefined();

			expect(
				fetcher.mock.calls.map(([url]) => {
					return url;
				}),
			).toStrictEqual(["https://example.test", "https://example.test"]);
		},
	);

	test("should classify exhausted body-read failures as transport errors", async () => {
		const fetcher = vi.fn<typeof fetch>().mockResolvedValue(failedBody());
		const client = createJsonClient({ fetcher, retries: 0 });
		const request = captureFailure(client("https://example.test"));

		await vi.runAllTimersAsync();

		const cause = await request;

		expect(cause).toBeInstanceOf(HttpTransportError);
	});

	test("should download binary files unencoded and retry truncated ones", async () => {
		const fetcher = vi
			.fn<typeof fetch>()
			.mockResolvedValueOnce(
				new Response(new Uint8Array(2), { headers: { "Content-Length": "4" } }),
			)
			.mockResolvedValueOnce(
				new Response(new Uint8Array(4), { headers: { "Content-Length": "4" } }),
			);

		const request = createBytesClient({ fetcher })("https://example.test");

		await vi.runAllTimersAsync();
		await expect(request).resolves.toHaveLength(4);

		expect(fetcher.mock.calls[0]?.[1]?.headers).toStrictEqual({
			"Accept": "application/octet-stream",
			"Accept-Encoding": "identity",
			"Range": "bytes=0-8388607",
		});

		expect(fetcher).toHaveBeenCalledTimes(2);
	});

	test("should resume large downloads chunk by chunk", async () => {
		const total = 8 * 1024 * 1024 + 3;
		const chunkSize = 8 * 1024 * 1024;

		const partial = (bytes: Uint8Array<ArrayBuffer>, start: number) => {
			return new Response(bytes, {
				headers: {
					"Content-Length": String(bytes.length),
					"Content-Range": `bytes ${start}-${start + bytes.length - 1}/${total}`,
				},
				status: 206,
			});
		};

		const fetcher = vi
			.fn<typeof fetch>()
			.mockResolvedValueOnce(partial(new Uint8Array(chunkSize).fill(1), 0))
			.mockRejectedValueOnce(new TypeError("fetch failed"))
			.mockResolvedValueOnce(partial(new Uint8Array(3).fill(2), chunkSize));

		const request = createBytesClient({ fetcher })("https://example.test");

		await vi.runAllTimersAsync();

		const bytes = await request;

		expect(bytes).toHaveLength(total);
		expect(bytes[0]).toBe(1);
		expect(bytes[total - 1]).toBe(2);

		expect(fetcher.mock.calls[2]?.[1]?.headers).toMatchObject({
			Range: `bytes=${chunkSize}-${total - 1}`,
		});
	});

	test("should retry truncated JSON but keep persistently malformed data fatal", async () => {
		const fetcher = vi
			.fn<typeof fetch>()
			.mockResolvedValueOnce(new Response('{"incomplete":'))
			.mockResolvedValueOnce(new Response("not JSON"));

		const client = createJsonClient({ fetcher, retries: 1 });
		const request = captureFailure(client("https://example.test"));

		await vi.runAllTimersAsync();

		const cause = await request;

		expect(cause).toBeInstanceOf(SyntaxError);
		expect(isTransientHttpError(cause)).toBe(false);
	});

	test("should retry an HTML response and recover when JSON returns", async () => {
		const fetcher = vi
			.fn<typeof fetch>()
			.mockResolvedValueOnce(new Response("<!DOCTYPE html><html>Maintenance</html>"))
			.mockResolvedValueOnce(Response.json({ recovered: true }));

		const request = createJsonClient({ fetcher, retries: 1 })("https://example.test");

		await vi.runAllTimersAsync();
		await expect(request).resolves.toStrictEqual({ recovered: true });
		expect(fetcher).toHaveBeenCalledTimes(2);
	});

	test("should classify exhausted HTML responses as transient without logging their body", async () => {
		const fetcher = vi
			.fn<typeof fetch>()
			.mockResolvedValueOnce(new Response(" \n<html>Maintenance</html>"))
			.mockResolvedValueOnce(new Response(" \n<html>Maintenance</html>"));

		const request = captureFailure(
			createJsonClient({ fetcher, retries: 1 })("https://example.test"),
		);

		await vi.runAllTimersAsync();

		const error = await request;

		expect(isTransientHttpError(error)).toBe(true);
		expect(error).toBeInstanceOf(Error);
		expect(String(error)).toContain("https://example.test");
		expect(String(error)).not.toContain("Maintenance");
		expect(fetcher).toHaveBeenCalledTimes(2);
	});

	test.each(["999999", new Date(Date.now() + 86_400_000).toUTCString()])(
		"should cap Retry-After at 30 seconds for %s",
		async (retryAfter) => {
			const fetcher = vi
				.fn<typeof fetch>()
				.mockResolvedValueOnce(
					new Response(undefined, {
						headers: { "Retry-After": retryAfter },
						status: 429,
					}),
				)
				.mockResolvedValueOnce(Response.json({ recovered: true }));

			const request = createJsonClient({ fetcher })("https://example.test");

			await vi.advanceTimersByTimeAsync(29_999);

			expect(
				fetcher.mock.calls.map(([url]) => {
					return url;
				}),
			).toStrictEqual(["https://example.test"]);

			await vi.advanceTimersByTimeAsync(1);
			await expect(request).resolves.toStrictEqual({ recovered: true });
		},
	);

	test("should release the queue after an exhausted request", async () => {
		const fetcher = vi
			.fn<typeof fetch>()
			.mockRejectedValueOnce(new DOMException("Timed out", "TimeoutError"))
			.mockResolvedValueOnce(Response.json({ healthy: true }));

		const getJson = createJsonClient({ concurrency: 1, fetcher, retries: 0 });
		const failed = captureFailure(getJson("https://example.test/failed"));
		const healthy = getJson("https://example.test/healthy");

		await vi.runAllTimersAsync();

		const cause = await failed;

		expect(cause).toBeInstanceOf(HttpTransportError);
		await expect(healthy).resolves.toStrictEqual({ healthy: true });
	});

	test("should not disguise authentication or programming failures as unavailable records", async () => {
		const error = new TypeError("Invalid request configuration");
		const fetcher = vi.fn<typeof fetch>().mockRejectedValue(error);
		const client = createJsonClient({ fetcher });
		const request = captureFailure(client("https://example.test"));

		await vi.runAllTimersAsync();

		const cause = await request;

		expect(cause).toBe(error);
	});
});
