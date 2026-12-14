import { Percentage } from "./percentage";

/** Population by age group at the census, as head counts. The groups add up to the population. */
export class AgeStructure {
	public readonly from15to24: number;

	public readonly from25to39: number;

	public readonly from40to54: number;

	public readonly from55to64: number;

	public readonly from65to79: number;

	/** 80 years or more. */
	public readonly from80: number;

	/** Fewer than 15 years. */
	public readonly under15: number;

	/** Fewer than 20 years: it overlaps the groups above, so it is not part of their total. */
	public readonly under20: number;

	public readonly year: number;

	public constructor(
		properties: Pick<
			AgeStructure,
			| "from15to24"
			| "from25to39"
			| "from40to54"
			| "from55to64"
			| "from65to79"
			| "from80"
			| "under15"
			| "under20"
			| "year"
		>,
	) {
		this.from15to24 = properties.from15to24;
		this.from25to39 = properties.from25to39;
		this.from40to54 = properties.from40to54;
		this.from55to64 = properties.from55to64;
		this.from65to79 = properties.from65to79;
		this.from80 = properties.from80;
		this.under15 = properties.under15;
		this.under20 = properties.under20;
		this.year = properties.year;
	}

	/**
	 * @returns The share of each group, of the under 20 and of the 65 or more, in percent, and the
	 *   youth index (people under 20 for 100 people of 65 or more), or `undefined` for an empty
	 *   population.
	 */
	public getProfile() {
		const seniors = this.from65to79 + this.from80;

		const total =
			this.under15 +
			this.from15to24 +
			this.from25to39 +
			this.from40to54 +
			this.from55to64 +
			seniors;

		if (total <= 0) {
			return undefined;
		}

		return {
			from15to24Share: Percentage.of(this.from15to24, total) ?? 0,
			from25to39Share: Percentage.of(this.from25to39, total) ?? 0,
			from40to54Share: Percentage.of(this.from40to54, total) ?? 0,
			from55to64Share: Percentage.of(this.from55to64, total) ?? 0,
			from65to79Share: Percentage.of(this.from65to79, total) ?? 0,
			from80Share: Percentage.of(this.from80, total) ?? 0,
			seniorShare: Percentage.of(seniors, total) ?? 0,
			under15Share: Percentage.of(this.under15, total) ?? 0,
			under20Share: Percentage.of(this.under20, total) ?? 0,
			youthIndex: seniors <= 0 ? undefined : Math.round((this.under20 / seniors) * 100),
		};
	}
}
