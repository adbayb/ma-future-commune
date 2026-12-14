import { strToU8, zipSync } from "fflate";
import { describe, expect, test, vi } from "vitest";
import { createMelodiFileSource } from "./create-melodi-file-source";

const CATALOG = {
	product: [
		{
			accessURL: "https://example.test/old",
			format: "CSV",
			issued: "2025-01-01",
			language: "FR",
		},
		{
			accessURL: "https://example.test/new",
			format: "CSV",
			issued: "2026-01-01",
			language: "FR",
		},
		{
			accessURL: "https://example.test/en",
			format: "CSV",
			issued: "2027-01-01",
			language: "EN",
		},
	],
};

const archive = (lines: readonly string[]) => {
	return zipSync({
		"DS_TEST_data.csv": strToU8(
			['"GEO";"GEO_OBJECT";"MEASURE";"AGE";"TIME_PERIOD";"OBS_VALUE"', ...lines].join("\n"),
		),
	});
};

const query = {
	cityCodes: ["44109", "98611"],
	dataset: "DS_TEST",
	filters: { MEASURE: ["POP"] },
	keyDimension: "MEASURE",
};

describe("melodi bulk files", () => {
	test("should keep the most aggregated filtered commune series from the latest archive", async () => {
		const getJson = vi.fn().mockResolvedValue(CATALOG);

		const getBytes = vi
			.fn()
			.mockResolvedValue(
				archive([
					'"44109";"COM";"POP";"Y15";2021;100',
					'"44109";"COM";"POP";"_T";2021;300',
					'"44109";"COM";"OTHER";"_T";2021;1',
					'"44109";"DEP";"POP";"_T";2021;9',
					'"44109";"COM";"POP";"_T";2020;;',
					'"74010";"COM";"POP";"_T";2021;50',
				]),
			);

		const source = createMelodiFileSource({ getBytes, getJson });
		const observations = await source(query);

		expect(getBytes).toHaveBeenCalledExactlyOnceWith("https://example.test/new");

		expect(
			observations.map(({ key, cityCode, value, year }) => {
				return { key, cityCode, value, year };
			}),
		).toStrictEqual([{ key: "POP", cityCode: "44109", value: 300, year: 2021 }]);

		await source({ ...query, cityCodes: ["74010"] });
	});

	test("should reject a dataset without a French CSV archive", async () => {
		const source = createMelodiFileSource({
			getBytes: vi.fn(),
			getJson: vi.fn().mockResolvedValue({ product: [] }),
		});

		await expect(source(query)).rejects.toThrow("no CSV archive listed for DS_TEST");
	});

	test("should reject an archive without commune observations", async () => {
		const source = createMelodiFileSource({
			getBytes: vi.fn().mockResolvedValue(archive([])),
			getJson: vi.fn().mockResolvedValue(CATALOG),
		});

		await expect(source(query)).rejects.toThrow("no commune observation in DS_TEST");
	});

	test("should download an invalid archive again before rejecting it", async () => {
		const valid = archive(['"44109";"COM";"POP";"_T";2021;300']);

		const getBytes = vi
			.fn()
			.mockResolvedValueOnce(valid.subarray(0, 40))
			.mockResolvedValueOnce(valid);

		const source = createMelodiFileSource({
			getBytes,
			getJson: vi.fn().mockResolvedValue(CATALOG),
		});

		await expect(source(query)).resolves.toHaveLength(1);
		expect(getBytes).toHaveBeenCalledTimes(2);

		const failing = createMelodiFileSource({
			getBytes: vi.fn().mockResolvedValue(strToU8("<html>Quota</html>")),
			getJson: vi.fn().mockResolvedValue(CATALOG),
		});

		await expect(failing(query)).rejects.toThrow(
			'invalid archive from https://example.test/new (18 bytes, starting with "<html>Quota</html>")',
		);
	});
});
