import { describe, expect, test, vi } from "vitest";
import { fetchTabularFirstRow, fetchTabularRows } from "./tabular";

describe("tabular API pagination", () => {
	test("should reject a malformed successful response", async () => {
		const getJson = vi.fn().mockResolvedValue({});

		await expect(fetchTabularRows(getJson, "resource", {})).rejects.toThrow("invalid data");
		await expect(fetchTabularFirstRow(getJson, "resource", {})).rejects.toThrow("invalid data");
	});

	test("should reject incomplete results when pagination exceeds its limit", async () => {
		const getJson = vi.fn().mockResolvedValue({
			data: [],
			links: { next: "https://example.test/next" },
		});

		await expect(fetchTabularRows(getJson, "resource", {})).rejects.toThrow(
			"pagination exceeds 20 pages",
		);

		expect(getJson).toHaveBeenCalledTimes(20);
	});

	test("should reject oversized pagination from the first page", async () => {
		const getJson = vi.fn().mockResolvedValue({
			data: [],
			links: { next: "https://example.test/page=2" },
			meta: { page: 1, page_size: 50, total: 5000 },
		});

		await expect(fetchTabularRows(getJson, "resource", {})).rejects.toThrow(
			"pagination exceeds 20 pages",
		);

		// oxlint-disable-next-line vitest/prefer-called-times -- The preset also requires called-once assertions.
		expect(getJson).toHaveBeenCalledOnce();
	});

	test("should get the first row without following next pages", async () => {
		const getJson = vi.fn().mockResolvedValue({
			data: [{ annee: 2025 }],
			links: { next: "https://example.test/next" },
		});

		await expect(
			fetchTabularFirstRow(getJson, "resource", { page_size: "1" }),
		).resolves.toStrictEqual({
			annee: 2025,
		});

		// oxlint-disable-next-line vitest/prefer-called-times -- The preset also requires called-once assertions.
		expect(getJson).toHaveBeenCalledOnce();
	});
});
