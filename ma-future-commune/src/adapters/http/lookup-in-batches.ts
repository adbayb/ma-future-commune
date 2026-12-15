import { HttpError, isTransientHttpError } from "./http-client";

type LookupInBatchesInput<Data> = {
	batchSize: number;
	cityCodes: readonly string[];
	fetchBatch: (cityCodes: readonly string[]) => Promise<Iterable<readonly [string, Data]>>;
	/** Use "reject" for mandatory shared exports rather than omitting unavailable records. */
	missingRecords?: "omit" | "reject";
	/** Source name included in failures. */
	source: string;
};

// Long national runs would otherwise stay silent until they finish or time out.
const PROGRESS_LOG_INTERVAL_MS = 5 * 60 * 1000;
// Tolerates a few malformed or unexpected per-commune answers, never a systematic failure.
const MIN_UNEXPECTED_FAILURE_BUDGET = 10;
const MAX_UNEXPECTED_FAILURE_SHARE = 0.01;
const MAX_LISTED_CODES = 5;
const MAX_LOGGED_BODY_LENGTH = 300;

// A national batch holds every commune: list a few, so that the cause stays readable in the logs.
const summarizeBatch = (batch: readonly string[]) => {
	const listed = batch.slice(0, MAX_LISTED_CODES).join(", ");

	return batch.length > MAX_LISTED_CODES
		? `${listed} and ${batch.length - MAX_LISTED_CODES} more`
		: listed;
};

// The message of an error with the ones that caused it, for example `fetch failed: Connect Timeout`.
const describe = (error: unknown): string => {
	if (!(error instanceof Error)) {
		return String(error);
	}

	return error.cause === undefined ? error.message : `${error.message}: ${describe(error.cause)}`;
};

/**
 * Fetch per-commune data with bounded concurrent batches. HTTP 404 batches are split to isolate
 * missing records. Exhausted transient batches are logged and omitted without another retry tree.
 * Unexpected failures are isolated the same way and omitted within a small budget (1% of communes,
 * at least 10), so one odd commune cannot abort a national ingestion; beyond it, or for mandatory
 * shared exports, the lookup rejects.
 *
 * @param input - The communes, batch size, and batch fetcher.
 * @returns The data found, by commune code.
 */
export const lookupInBatches = async <Data>(
	input: LookupInBatchesInput<Data>,
): Promise<ReadonlyMap<string, Data>> => {
	const { batchSize, cityCodes, fetchBatch, missingRecords = "omit", source } = input;
	const result = new Map<string, Data>();
	const batches: (readonly string[])[] = [];
	const workerCount = 16;
	let consecutiveTransientFailures = 0;
	let unexpectedFailures = 0;

	const unexpectedFailureBudget = Math.max(
		MIN_UNEXPECTED_FAILURE_BUDGET,
		Math.floor(cityCodes.length * MAX_UNEXPECTED_FAILURE_SHARE),
	);

	let nextBatch = 0;
	let completedBatches = 0;
	let failure: Error | undefined;
	const startedAt = Date.now();
	let lastLoggedAt = startedAt;

	if (!Number.isInteger(batchSize) || batchSize < 1) {
		throw new Error("Batch size must be a positive integer");
	}

	for (let index = 0; index < cityCodes.length; index += batchSize) {
		batches.push(cityCodes.slice(index, index + batchSize));
	}

	const getBatch = async (
		batch: readonly string[],
	): Promise<readonly (readonly [string, Data])[]> => {
		try {
			const entries = [...(await fetchBatch(batch))];

			consecutiveTransientFailures = 0;

			return entries;
		} catch (error) {
			if (missingRecords === "reject") {
				throw error;
			}

			const isMissing = error instanceof HttpError && error.status === 404;

			if (!isMissing && !isTransientHttpError(error) && batch.length === 1) {
				unexpectedFailures += 1;

				if (unexpectedFailures > unexpectedFailureBudget) {
					throw new Error(
						`[${source}] More than ${unexpectedFailureBudget} unexpected failures`,
						{ cause: error },
					);
				}

				console.warn(
					`[${source}] Unexpected failure for ${batch[0]}:`,
					error,
					// The body is hidden from the error output: a short excerpt keeps the cause diagnosable.
					...(error instanceof HttpError && error.body !== undefined
						? [`Response body: ${error.body.slice(0, MAX_LOGGED_BODY_LENGTH)}`]
						: []),
				);

				return [];
			}

			if (isTransientHttpError(error)) {
				consecutiveTransientFailures += 1;

				if (consecutiveTransientFailures >= workerCount) {
					throw new Error(`[${source}] Repeated transient failures; source unavailable`, {
						cause: error,
					});
				}
			}

			if (batch.length === 1 || isTransientHttpError(error)) {
				const message = error instanceof Error ? error.message : String(error);

				console.warn(`[${source}] Data unavailable for ${batch.join(", ")}: ${message}`);

				return [];
			}

			const middle = Math.floor(batch.length / 2);
			const left = await getBatch(batch.slice(0, middle));
			const right = await getBatch(batch.slice(middle));

			return [...left, ...right];
		}
	};

	const work = async () => {
		while (failure === undefined && nextBatch < batches.length) {
			const batch = batches[nextBatch];

			nextBatch += 1;

			if (batch === undefined) {
				break;
			}

			try {
				for (const [cityCode, data] of await getBatch(batch)) {
					result.set(cityCode, data);
				}

				completedBatches += 1;

				const now = Date.now();

				if (now - lastLoggedAt >= PROGRESS_LOG_INTERVAL_MS) {
					lastLoggedAt = now;

					console.info(
						`[${source}] ${completedBatches}/${batches.length} batches in ${Math.round((now - startedAt) / 60_000)} min`,
					);
				}
			} catch (error) {
				failure = new Error(
					`[${source}] Failed ${summarizeBatch(batch)}: ${describe(error)}`,
					{
						cause: error,
					},
				);
			}
		}
	};

	await Promise.all(Array.from({ length: Math.min(workerCount, batches.length) }, work));

	if (failure !== undefined) {
		throw failure;
	}

	return result;
};
