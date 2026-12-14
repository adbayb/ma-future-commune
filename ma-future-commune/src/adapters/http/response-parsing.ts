export const toNumber = (value: unknown) => {
	if (typeof value === "number") {
		return Number.isFinite(value) ? value : undefined;
	}

	if (typeof value !== "string" || value.trim() === "") {
		return undefined;
	}

	const parsed = Number(value.replace(",", "."));

	return Number.isFinite(parsed) ? parsed : undefined;
};

export const toRecord = (value: unknown): Record<string, unknown> => {
	return typeof value === "object" && value !== null && !Array.isArray(value)
		? (value as Record<string, unknown>)
		: {};
};

export const toArray = (value: unknown): unknown[] => {
	return Array.isArray(value) ? value : [];
};

export const toText = (value: unknown) => {
	return typeof value === "string" && value !== "" ? value : undefined;
};

/**
 * Quotes a value for an ODSQL `where` clause (Opendatasoft Explore API v2.1).
 *
 * @param value - The raw value.
 * @returns The quoted value, stripped of quotes and backslashes.
 */
export const toOdsqlString = (value: string) => {
	return `"${value.replaceAll(/["\\]/gu, "")}"`;
};

export const toOdsqlList = (values: readonly string[]) => {
	return values
		.map((value) => {
			return toOdsqlString(value);
		})
		.join(",");
};

/**
 * Parses a delimited text file (RFC 4180 quoting) into records keyed by the header row.
 *
 * @param text - The file content.
 * @param separator - The field separator, e.g. `,` or `;`.
 * @returns One record per data row.
 */
export const parseCsv = (text: string, separator: string): Record<string, string>[] => {
	return [...iterateCsv(text, separator)];
};

/**
 * Iterates over CSV records without retaining all parsed rows in memory.
 *
 * @param text - The file content.
 * @param separator - The field separator.
 * @yields {Record<string, string>} One record per data row.
 */
export const iterateCsv = function* iterateCsv(
	text: string,
	separator: string,
): Generator<Record<string, string>, void> {
	const rows = parseCsvRows(text, separator);
	const first = rows.next();
	const header: string[] = first.done ? [] : first.value;

	for (const row of rows) {
		yield Object.fromEntries(
			header.map((column, index) => {
				return [column, row[index] ?? ""];
			}),
		);
	}
};

/**
 * Iterates over the raw cells of every CSV row, header included, for files whose rows are longer
 * than their header (repeated column groups published with a single header).
 *
 * @param text - The file content.
 * @param separator - The field separator.
 * @yields {string[]} The cells of one row.
 */
export const iterateCsvRows = function* iterateCsvRows(
	text: string,
	separator: string,
): Generator<string[], void> {
	yield* parseCsvRows(text, separator);
};

const parseCsvRows = function* parseCsvRows(
	text: string,
	separator: string,
): Generator<string[], void> {
	let row: string[] = [];
	let field = "";
	let isQuoted = false;

	for (let index = 0; index < text.length; index += 1) {
		const character = text[index];

		if (isQuoted) {
			if (character === '"' && text[index + 1] === '"') {
				field += '"';
				index += 1;
			} else if (character === '"') {
				isQuoted = false;
			} else {
				field += character;
			}
		} else if (character === '"') {
			isQuoted = true;
		} else if (character === separator) {
			row.push(field);
			field = "";
		} else if (character === "\n") {
			row.push(field);
			yield row;
			row = [];
			field = "";
		} else if (character !== "\r") {
			field += character;
		}
	}

	if (field !== "" || row.length > 0) {
		row.push(field);
		yield row;
	}
};
