/** Fetches a URL and resolves with its binary body. */
export type GetBytes = (url: string) => Promise<Uint8Array>;
/** Fetches a URL and resolves with its parsed JSON body; rejects once retries are exhausted. */
export type GetJson = (url: string) => Promise<unknown>;
/** Fetches a URL and resolves with its raw text body (e.g. CSV files); rejects like `GetJson`. */
export type GetText = (url: string) => Promise<string>;

export type HttpClientOptions = {
	/** Maximum number of requests in flight. */
	concurrency?: number;
	fetcher?: typeof fetch;
	/** Minimum delay between two request starts, to stay below the API rate limit. */
	minIntervalMs?: number;
	retries?: number;
	timeoutMs?: number;
};

type HttpErrorDetails = {
	/** Response body, read once so the error can be shared by deduplicated callers. */
	body?: string | undefined;
	/** `Retry-After` response header. */
	retryAfter?: string | undefined;
};

// Error bodies are only inspected for short diagnostics; never buffer a large payload.
const MAX_ERROR_BODY_LENGTH = 64 * 1024;
const HTML_DOCUMENT_PATTERN = /^\s*<(?:!doctype\s+html\b|html\b)/iu;

export class HttpError extends Error {
	declare public readonly body: string | undefined;

	public readonly retryAfter: string | undefined;

	public readonly status: number;

	public readonly url: string;

	public constructor(url: string, status: number, details: HttpErrorDetails = {}) {
		super(`HTTP ${status} on ${url}`);
		// Not enumerable: logging the error would otherwise print the whole (HTML) response body.
		Object.defineProperty(this, "body", { enumerable: false, value: details.body });
		this.retryAfter = details.retryAfter;
		this.status = status;
		this.url = url;
		this.name = "HttpError";
	}

	public static async fromResponse(url: string, response: Response) {
		let body: string | undefined;

		try {
			const text = await response.text();

			body = text.slice(0, MAX_ERROR_BODY_LENGTH);
		} catch {
			body = undefined;
		}

		return new HttpError(url, response.status, {
			body,
			retryAfter: response.headers.get("retry-after") ?? undefined,
		});
	}
}

const RETRYABLE_STATUSES = new Set([408, 425, 429, 500, 502, 503, 504]);

const TRANSPORT_CODES = new Set([
	"EAI_AGAIN",
	"ECONNREFUSED",
	"ECONNRESET",
	"ENOTFOUND",
	"EPIPE",
	"ETIMEDOUT",
	"UND_ERR_BODY_TIMEOUT",
	"UND_ERR_CONNECT_TIMEOUT",
	"UND_ERR_HEADERS_TIMEOUT",
	"UND_ERR_SOCKET",
]);

class HttpUnexpectedHtmlError extends Error {
	public constructor(url: string) {
		super(`Expected JSON but received HTML on ${url}`);
		this.name = "HttpUnexpectedHtmlError";
	}
}

export class HttpTransportError extends Error {
	public constructor(url: string, cause: unknown) {
		super(`Transport retries exhausted on ${url}`, { cause });
		this.name = "HttpTransportError";
	}
}

export const isTransientHttpError = (error: unknown): boolean => {
	return (
		error instanceof HttpTransportError ||
		error instanceof HttpUnexpectedHtmlError ||
		(error instanceof HttpError && RETRYABLE_STATUSES.has(error.status))
	);
};

/**
 * One client per API host: its queue enforces that host's concurrency and rate limits.
 *
 * @param options - The queue, retry, and transport settings.
 * @returns A function fetching a URL as JSON.
 */
export const createJsonClient = (options: HttpClientOptions = {}): GetJson => {
	return createHttpClient(options, { Accept: "application/json" }, async (response, url) => {
		const body = await response.text();

		try {
			return JSON.parse(body) as unknown;
		} catch (error) {
			if (error instanceof SyntaxError && HTML_DOCUMENT_PATTERN.test(body)) {
				throw new HttpUnexpectedHtmlError(url);
			}

			throw error;
		}
	});
};

/**
 * Same queue and retries as `createJsonClient`, for files downloaded as text.
 *
 * @param options - The queue, retry, and transport settings.
 * @returns A function fetching a URL as text.
 */
export const createTextClient = (options: HttpClientOptions = {}): GetText => {
	return createHttpClient(options, { Accept: "text/csv, text/plain, */*" }, async (response) => {
		return response.text();
	});
};

/**
 * Same queue and retries as `createJsonClient`, for binary files.
 *
 * @param options - The queue, retry, and transport settings.
 * @returns A function fetching a URL as bytes.
 */
export const createBytesClient = (options: HttpClientOptions = {}): GetBytes => {
	const request = createHttpClient<BytesChunk>(
		options,
		// Binary files are usually compressed already; an on-the-fly encoding hides truncation.
		{ "Accept": "application/octet-stream", "Accept-Encoding": "identity" },
		async (response) => {
			const bytes = new Uint8Array(await response.arrayBuffer());
			const expectedLength = Number(response.headers.get("content-length") ?? Number.NaN);

			if (
				response.headers.get("content-encoding") === null &&
				Number.isFinite(expectedLength) &&
				bytes.length !== expectedLength
			) {
				// Same classification as an interrupted body, so the download is retried.
				throw new TypeError("terminated", {
					cause: new Error(`Received ${bytes.length} of ${expectedLength} bytes`),
				});
			}

			return {
				bytes,
				contentRange: response.headers.get("content-range") ?? undefined,
				partial: response.status === 206,
			};
		},
	);

	/*
	 * Large archives are fetched in ranges, each retried on its own: a dropped connection loses
	 * one chunk instead of the whole download. Servers ignoring `Range` answer the full file.
	 */
	return async (url) => {
		const first = await request(url, { Range: `bytes=0-${RANGE_CHUNK_BYTES - 1}` });
		const total = first.partial ? parseTotalLength(first.contentRange) : undefined;

		if (total === undefined || first.bytes.length >= total) {
			return first.bytes;
		}

		const result = new Uint8Array(total);

		result.set(first.bytes, 0);

		let offset = first.bytes.length;

		while (offset < total) {
			const end = Math.min(offset + RANGE_CHUNK_BYTES, total) - 1;
			const chunk = await request(url, { Range: `bytes=${offset}-${end}` });

			if (!chunk.partial || chunk.bytes.length !== end - offset + 1) {
				throw new TypeError("terminated", {
					cause: new Error(`Unexpected range response on ${url}`),
				});
			}

			result.set(chunk.bytes, offset);
			offset += chunk.bytes.length;
		}

		return result;
	};
};

type BytesChunk = {
	bytes: Uint8Array;
	contentRange: string | undefined;
	partial: boolean;
};

const RANGE_CHUNK_BYTES = 8 * 1024 * 1024;
const TOTAL_LENGTH_PATTERN = /\/(\d+)$/u;

const parseTotalLength = (contentRange: string | undefined) => {
	const total = Number(TOTAL_LENGTH_PATTERN.exec(contentRange ?? "")?.[1]);

	return Number.isSafeInteger(total) ? total : undefined;
};

type HttpRequest<Body> = (
	url: string,
	extraHeaders?: Readonly<Record<string, string>>,
) => Promise<Body>;

/** Queues, rate-limits, and retries the requests of one API host. */
class HttpClient<Body> {
	private activeCount = 0;

	private readonly concurrency: number;

	private readonly fetcher: typeof fetch;

	private readonly headers: Readonly<Record<string, string>>;

	private readonly minIntervalMs: number;

	private nextStartAt = 0;

	private readonly readBody: (response: Response, url: string) => Promise<Body>;

	private readonly retries: number;

	private readonly timeoutMs: number;

	private readonly waitingQueue: (() => void)[] = [];

	public constructor(
		options: HttpClientOptions,
		headers: Readonly<Record<string, string>>,
		readBody: (response: Response, url: string) => Promise<Body>,
	) {
		this.concurrency = options.concurrency ?? 4;
		this.fetcher = options.fetcher ?? fetch;
		this.minIntervalMs = options.minIntervalMs ?? 0;
		this.retries = options.retries ?? 3;
		this.timeoutMs = options.timeoutMs ?? 30_000;
		this.headers = headers;
		this.readBody = readBody;
	}

	private static getRetryDelay(error: unknown, attempt: number): number {
		const header = error instanceof HttpError ? error.retryAfter : undefined;

		if (header === undefined) {
			return Math.min(30_000, 2 ** attempt * 1000);
		}

		const seconds = Number(header);

		const requested = Number.isFinite(seconds)
			? seconds * 1000
			: Date.parse(header) - Date.now();

		return Math.min(30_000, requested > 0 ? requested : 2 ** attempt * 1000);
	}

	private static isTransportFailure(error: unknown): boolean {
		return (
			error instanceof Error &&
			(error.name === "AbortError" ||
				error.name === "TimeoutError" ||
				(error instanceof TypeError &&
					(error.message === "fetch failed" || error.message === "terminated")) ||
				("code" in error &&
					typeof error.code === "string" &&
					TRANSPORT_CODES.has(error.code)))
		);
	}

	private static async sleep(durationMs: number) {
		return new Promise((resolve) => {
			setTimeout(resolve, durationMs);
		});
	}

	public async request(url: string, extraHeaders: Readonly<Record<string, string>> = {}) {
		await this.acquire();

		try {
			return await this.fetchBody(url, extraHeaders, 0);
		} finally {
			this.release();
		}
	}

	private async acquire() {
		if (this.activeCount < this.concurrency) {
			this.activeCount += 1;
		} else {
			// The released slot is handed over as is, so `activeCount` stays unchanged.
			await new Promise<void>((resolve) => {
				this.waitingQueue.push(resolve);
			});
		}

		const now = Date.now();
		const startAt = Math.max(now, this.nextStartAt);

		this.nextStartAt = startAt + this.minIntervalMs;
		await HttpClient.sleep(startAt - now);
	}

	private async fetchBody(
		url: string,
		extraHeaders: Readonly<Record<string, string>>,
		attempt: number,
	): Promise<Body> {
		try {
			const response = await this.fetcher(url, {
				headers: { ...this.headers, ...extraHeaders },
				signal: AbortSignal.timeout(this.timeoutMs),
			});

			if (!response.ok) {
				throw await HttpError.fromResponse(url, response);
			}

			return await this.readBody(response, url);
		} catch (error) {
			const transportFailure = HttpClient.isTransportFailure(error);

			if (
				!transportFailure &&
				!isTransientHttpError(error) &&
				!(error instanceof SyntaxError)
			) {
				throw error;
			}

			if (attempt >= this.retries) {
				if (transportFailure) {
					throw new HttpTransportError(url, error);
				}

				throw error;
			}

			await HttpClient.sleep(HttpClient.getRetryDelay(error, attempt));

			return this.fetchBody(url, extraHeaders, attempt + 1);
		}
	}

	private release() {
		const next = this.waitingQueue.shift();

		if (next === undefined) {
			this.activeCount -= 1;

			return;
		}

		// Hands the slot over to the next request: the active count stays the same.
		next();
	}
}

const createHttpClient = <Body>(
	options: HttpClientOptions,
	headers: Readonly<Record<string, string>>,
	readBody: (response: Response, url: string) => Promise<Body>,
): HttpRequest<Body> => {
	const client = new HttpClient(options, headers, readBody);

	return async (url, extraHeaders) => {
		return client.request(url, extraHeaders);
	};
};
