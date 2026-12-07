import { Unzip, UnzipInflate } from "fflate";

// Feeds the inflater in bounded slices so national archives never decompress at once.
const CHUNK_SIZE = 1024 * 1024;
const CARRIAGE_RETURN_PATTERN = /\r$/u;

/**
 * Stream the CSV entries of a zip archive row by row: national files can exceed the maximum string
 * length once decompressed. Fields may be double-quoted; quoted separators and line breaks are not
 * supported.
 *
 * @param archive - The zip archive.
 * @param entryPattern - Selects the CSV entries to read.
 * @param separator - The field separator.
 * @param onRow - Called with the fields of each data row and the index of each header column, so
 *   callers can skip rows before building objects.
 * @returns Whether a matching entry with a header was read.
 */
export const readZippedCsvRows = (
	archive: Uint8Array,
	entryPattern: RegExp,
	separator: string,
	onRow: (fields: readonly string[], columns: ReadonlyMap<string, number>) => void,
): boolean => {
	const unzip = new Unzip();
	let found = false;

	unzip.register(UnzipInflate);

	unzip.onfile = (file) => {
		if (!entryPattern.test(file.name)) {
			return;
		}

		let columns: Map<string, number> | undefined;
		let pending = "";
		// One decoder per entry keeps UTF-8 sequences split across chunks intact.
		const decoder = new TextDecoder();

		const onLine = (line: string) => {
			if (line === "") {
				return;
			}

			const fields = line.split(separator);

			for (const [index, field] of fields.entries()) {
				if (field.length >= 2 && field.startsWith('"') && field.endsWith('"')) {
					fields[index] = field.slice(1, -1);
				}
			}

			if (columns === undefined) {
				columns = new Map(
					fields.map((column, index) => {
						return [column, index];
					}),
				);

				found = true;

				return;
			}

			onRow(fields, columns);
		};

		file.ondata = (error, chunk, final) => {
			if (error !== null) {
				throw error;
			}

			const lines = (pending + decoder.decode(chunk, { stream: !final })).split("\n");

			pending = lines.pop() ?? "";

			for (const line of lines) {
				onLine(line.replace(CARRIAGE_RETURN_PATTERN, ""));
			}

			if (final) {
				onLine(pending.replace(CARRIAGE_RETURN_PATTERN, ""));
			}
		};

		file.start();
	};

	for (let offset = 0; offset < archive.length; offset += CHUNK_SIZE) {
		unzip.push(
			archive.subarray(offset, offset + CHUNK_SIZE),
			offset + CHUNK_SIZE >= archive.length,
		);
	}

	return found;
};
