import { strToU8, zipSync } from "fflate";
import { describe, expect, test } from "vitest";
import { isZipArchive, readZippedCsvRows } from "./zipped-csv";

describe("zipped CSV rows", () => {
	test("should stream quoted rows of matching entries only", () => {
		const archive = zipSync({
			"data_data.csv": strToU8(
				'"GEO";"NAME";"OBS_VALUE"\r\n"44109";"Nantes";12\r\n"2A004";"Île";\r\n',
			),
			"data_metadata.csv": strToU8('"COD_VAR"\r\n"GEO"\r\n'),
		});

		const rows: (readonly string[])[] = [];
		let header: readonly string[] = [];

		const found = readZippedCsvRows(archive, /_data\.csv$/u, ";", (fields, columns) => {
			header = [...columns.keys()];
			rows.push(fields);
		});

		expect(found).toBe(true);
		expect(header).toStrictEqual(["GEO", "NAME", "OBS_VALUE"]);

		expect(rows).toStrictEqual([
			["44109", "Nantes", "12"],
			["2A004", "Île", ""],
		]);
	});

	test("should report an archive without a matching entry", () => {
		const archive = zipSync({ "readme.txt": strToU8("none") });

		expect(
			readZippedCsvRows(archive, /_data\.csv$/u, ";", () => {
				/* Empty */
			}),
		).toBe(false);
	});

	test("should detect truncated and non-zip archives", () => {
		const archive = zipSync({ "data_data.csv": strToU8("GEO\n44109\n") });

		expect(isZipArchive(archive)).toBe(true);
		expect(isZipArchive(archive.subarray(0, -10))).toBe(false);
		expect(isZipArchive(strToU8("<html></html>"))).toBe(false);
	});
});
