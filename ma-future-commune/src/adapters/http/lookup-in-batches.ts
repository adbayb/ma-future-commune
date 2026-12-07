import { HttpError } from "./http-client";

type LookupInBatchesInput<Data> = {
	batchSize: number;
	cityCodes: readonly string[];
	fetchBatch: (cityCodes: readonly string[]) => Promise<Iterable<readonly [string, Data]>>;
	/** Use "reject" for shared exports, where HTTP 404 means the source file is missing. */
	missingRecords?: "omit" | "reject";
	/** Source name included in failures. */
	source: string;
};

/**
 * Fetch per-commune data with bounded concurrent batches. HTTP 404 batches are split to isolate
 * missing records, which are logged and omitted. Other failures reject the lookup.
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
			return [...(await fetchBatch(batch))];
		} catch (error) {
			if (
				missingRecords === "reject" ||
				!(error instanceof HttpError) ||
				error.status !== 404
			) {
				throw error;
			}

			if (batch.length === 1) {
				console.warn(`[${source}] Data unavailable for ${batch[0]}: ${error.message}`);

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
