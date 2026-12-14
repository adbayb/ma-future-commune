import { createHash, randomUUID } from "node:crypto";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { promisify } from "node:util";
import { gunzip, gzip } from "node:zlib";
import type { GetJson } from "./http-client";
import { toRecord } from "./response-parsing";

const compress = promisify(gzip);
const decompress = promisify(gunzip);
// Long enough to resume a failed monthly refresh fixed days later, short enough for fresh data.
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

const hasCode = (error: unknown, code: string): boolean => {
	return error instanceof Error && "code" in error && error.code === code;
};

const readCheckpoint = async (
	path: string,
	url: string,
): Promise<undefined | { body: unknown }> => {
	try {
		const bytes = await readFile(path);
		const text = await decompress(bytes);
		const checkpoint = toRecord(JSON.parse(text.toString("utf8")));

		if (
			checkpoint.url !== url ||
			typeof checkpoint.cachedAt !== "number" ||
			!Number.isFinite(checkpoint.cachedAt) ||
			!("body" in checkpoint)
		) {
			throw new SyntaxError("Invalid JSON checkpoint");
		}

		const age = Date.now() - checkpoint.cachedAt;

		return age >= 0 && age < MAX_AGE_MS ? { body: checkpoint.body } : undefined;
	} catch (error) {
		if (hasCode(error, "ENOENT")) {
			return undefined;
		}

		if (
			error instanceof SyntaxError ||
			hasCode(error, "Z_DATA_ERROR") ||
			hasCode(error, "Z_BUF_ERROR")
		) {
			console.warn(`Discarding corrupt HTTP checkpoint ${path}:`, error);
			await rm(path, { force: true });

			return undefined;
		}

		throw new Error(`Cannot read HTTP checkpoint ${path}`, { cause: error });
	}
};

/**
 * Reuses successful JSON responses for 7 days; disk failures remain explicit ingestion failures.
 *
 * @param getJson - The rate-limited upstream client.
 * @param directory - The directory containing durable response checkpoints.
 * @returns A client that checkpoints successful responses and deduplicates in-flight requests.
 */
export const createCachedJsonClient = (getJson: GetJson, directory: string): GetJson => {
	const pending = new Map<string, Promise<unknown>>();

	const load = async (url: string): Promise<unknown> => {
		const key = createHash("sha256").update(url).digest("hex");
		const path = join(directory, key.slice(0, 2), `${key}.json.gz`);
		const checkpoint = await readCheckpoint(path, url);

		if (checkpoint !== undefined) {
			return checkpoint.body;
		}

		const body = await getJson(url);
		const bytes = await compress(JSON.stringify({ body, cachedAt: Date.now(), url }));
		const temporaryPath = `${path}.${randomUUID()}.tmp`;

		try {
			await mkdir(dirname(path), { recursive: true });
			await writeFile(temporaryPath, bytes, { flag: "wx" });
			await rename(temporaryPath, path);
		} catch (error) {
			throw new Error(`Cannot write HTTP checkpoint ${path}`, { cause: error });
		} finally {
			await rm(temporaryPath, { force: true });
		}

		return body;
	};

	return async (url) => {
		const existing = pending.get(url);

		if (existing !== undefined) {
			return existing;
		}

		const request = load(url);

		pending.set(url, request);

		try {
			return await request;
		} finally {
			pending.delete(url);
		}
	};
};
