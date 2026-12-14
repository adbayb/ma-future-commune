/**
 * Share of `part` in `total`.
 *
 * @param part - The counted part.
 * @param total - The whole.
 * @returns The percentage with one decimal, or `undefined` when `total` is empty.
 */
export const toPercentage = (part: number, total: number) => {
	if (total <= 0) {
		return undefined;
	}

	return Math.round((part / total) * 1000) / 10;
};
