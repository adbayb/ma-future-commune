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

/**
 * Fetch per-commune data with bounded concurrent batches. HTTP 404 batches are split to isolate
 * missing records. Exhausted transient batches are logged and omitted without another retry tree.
 * Unexpected failures and mandatory shared-export failures reject the lookup.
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
	let nextBatch = 0;
	let failure: Error | undefined;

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
			if (
				missingRecords === "reject" ||
				!(
					(error instanceof HttpError && error.status === 404) ||
					isTransientHttpError(error)
				)
			) {
				throw error;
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
			} catch (error) {
				failure = new Error(`[${source}] Failed ${batch.join(", ")}`, { cause: error });
			}
		}
	};

	await Promise.all(Array.from({ length: Math.min(workerCount, batches.length) }, work));

	if (failure !== undefined) {
		throw failure;
	}

	return result;
};
