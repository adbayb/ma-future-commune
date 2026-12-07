import { Unzip, UnzipInflate } from "fflate";

// Feeds the inflater in bounded slices so national archives never decompress at once.
const CHUNK_SIZE = 1024 * 1024;
const CARRIAGE_RETURN_PATTERN = /\r$/u;
// The end-of-central-directory record follows at most a 64 KiB comment.
const END_OF_CENTRAL_DIRECTORY_SEARCH = 22 + 65_535;

/**
 * Check that bytes hold a complete zip archive: a local file header at the start and an
 * end-of-central-directory record at the end. Catches truncated or non-zip responses before
 * inflating them.
 *
 * @param archive - The downloaded bytes.
 * @returns Whether the bytes look like a complete zip archive.
 */
export const isZipArchive = (archive: Uint8Array): boolean => {
	// Signatures start with "PK" (80, 75).
	const hasSignature = (offset: number, third: number, fourth: number) => {
		return (
			archive[offset] === 80 &&
			archive[offset + 1] === 75 &&
			archive[offset + 2] === third &&
			archive[offset + 3] === fourth
		);
	};

	if (!hasSignature(0, 3, 4)) {
		return false;
	}

	const lowest = Math.max(0, archive.length - END_OF_CENTRAL_DIRECTORY_SEARCH);

	for (let offset = archive.length - 22; offset >= lowest; offset -= 1) {
		if (hasSignature(offset, 5, 6)) {
			return true;
		}
	}

	return false;
};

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
