import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { createCachedJsonClient } from "./create-cached-json-client";

const URL = "https://example.test/communes?code=44109";
const CHECKPOINT_KEY = createHash("sha256").update(URL).digest("hex");

describe("successful JSON checkpoints", () => {
	let directory: string;

	beforeEach(async () => {
		directory = await mkdtemp(join(tmpdir(), "commune-http-cache-"));
	});

	afterEach(async () => {
		vi.restoreAllMocks();
		await rm(directory, { force: true, recursive: true });
	});

	test("should resume completed requests with a fresh client after a late failure", async () => {
		const failure = new Error("Later source unavailable");

		const getJson = vi
			.fn()
			.mockResolvedValueOnce({ commune: "Nantes" })
			.mockRejectedValueOnce(failure);

		const first = createCachedJsonClient(getJson, directory);

		await expect(first(URL)).resolves.toStrictEqual({ commune: "Nantes" });
		await expect(first(`${URL}&page=2`)).rejects.toBe(failure);

		const recovered = vi.fn().mockResolvedValue({ commune: "Annecy" });
		const resumed = createCachedJsonClient(recovered, directory);

		await expect(resumed(URL)).resolves.toStrictEqual({ commune: "Nantes" });
		await expect(resumed(`${URL}&page=2`)).resolves.toStrictEqual({ commune: "Annecy" });
		expect(recovered.mock.calls).toStrictEqual([[`${URL}&page=2`]]);
	});

	test("should deduplicate concurrent identical URLs without conflating query parameters", async () => {
		const getJson = vi.fn().mockResolvedValue({ available: true });
		const client = createCachedJsonClient(getJson, directory);

		await Promise.all([client(URL), client(URL), client(`${URL}&page=2`)]);
		// Checkpoint reads finish in any order, so only the set of upstream calls is deterministic.
		expect(getJson).toHaveBeenCalledTimes(2);

		expect(getJson.mock.calls).toStrictEqual(
			expect.arrayContaining([[URL], [`${URL}&page=2`]]),
		);
	});

	test("should refetch successful responses after 7 days", async () => {
		const now = Date.now();
		const clock = vi.spyOn(Date, "now").mockReturnValue(now);
		const getJson = vi.fn().mockResolvedValue({ available: true });
		const client = createCachedJsonClient(getJson, directory);

		await client(URL);
		clock.mockReturnValue(now + 7 * 24 * 60 * 60 * 1000);
		await client(URL);
		expect(getJson.mock.calls).toStrictEqual([[URL], [URL]]);
	});

	test("should warn and refetch corrupt checkpoints and leave no partial writes", async () => {
		const warning = vi.spyOn(console, "warn").mockImplementation(() => {
			/* Empty */
		});

		const getJson = vi.fn().mockResolvedValue({ available: true });
		const client = createCachedJsonClient(getJson, directory);

		await client(URL);

		const shard = join(directory, CHECKPOINT_KEY.slice(0, 2));
		const path = join(shard, `${CHECKPOINT_KEY}.json.gz`);

		await writeFile(path, "incomplete gzip");
		await expect(client(URL)).resolves.toStrictEqual({ available: true });

		expect(warning).toHaveBeenCalledWith(
			`Discarding corrupt HTTP checkpoint ${path}:`,
			expect.any(Error),
		);

		const files = await readdir(shard);

		expect(files).toStrictEqual([`${CHECKPOINT_KEY}.json.gz`]);
		expect(getJson.mock.calls).toStrictEqual([[URL], [URL]]);
	});

	test("should surface storage failures instead of claiming resumability", async () => {
		const path = join(directory, "not-a-directory");

		await writeFile(path, "file");

		const getJson = vi.fn().mockResolvedValue({ available: true });
		const client = createCachedJsonClient(getJson, path);

		await expect(client(URL)).rejects.toThrow("Cannot read HTTP checkpoint");
		expect(getJson.mock.calls).toStrictEqual([]);
	});

	test("should fail explicitly and clean up temporary files when checkpoint publication fails", async () => {
		const shard = join(directory, CHECKPOINT_KEY.slice(0, 2));
		const path = join(shard, `${CHECKPOINT_KEY}.json.gz`);

		const getJson = vi.fn().mockImplementation(async () => {
			await mkdir(path, { recursive: true });

			return { available: true };
		});

		const client = createCachedJsonClient(getJson, directory);

		await expect(client(URL)).rejects.toThrow("Cannot write HTTP checkpoint");

		const files = await readdir(shard);

		expect(files).toStrictEqual([`${CHECKPOINT_KEY}.json.gz`]);
	});
});
