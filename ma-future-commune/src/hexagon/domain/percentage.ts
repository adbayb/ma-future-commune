/** Share of a part in a whole, in percent. */
// oxlint-disable-next-line typescript/no-extraneous-class -- domain concepts are classes, even stateless ones.
export class Percentage {
	/**
	 * Share of `part` in `total`.
	 *
	 * @param part - The counted part.
	 * @param total - The whole.
	 * @returns The percentage with one decimal, or `undefined` when a value is missing or `total`
	 *   is empty.
	 */
	public static of(part: number | undefined, total: number | undefined) {
		if (part === undefined || total === undefined || total <= 0) {
			return undefined;
		}

		return Math.round((part / total) * 1000) / 10;
	}
}
