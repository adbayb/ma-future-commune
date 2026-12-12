import { toPercentage } from "./percentage";

/** Population by age group at the census, as head counts. The groups add up to the population. */
export type AgeStructure = {
	readonly from15to24: number;
	readonly from25to39: number;
	readonly from40to54: number;
	readonly from55to64: number;
	readonly from65to79: number;
	/** 80 years or more. */
	readonly from80: number;
	/** Fewer than 15 years. */
	readonly under15: number;
	/** Fewer than 20 years: it overlaps the groups above, so it is not part of their total. */
	readonly under20: number;
	readonly year: number;
};

/**
 * @param structure - Population by age group.
 * @returns The share of each group, of the under 20 and of the 65 or more, in percent, and the
 *   youth index (people under 20 for 100 people of 65 or more), or `undefined` for an empty
 *   population.
 */
export const getAgeProfile = (structure: AgeStructure) => {
	const seniors = structure.from65to79 + structure.from80;

	const total =
		structure.under15 +
		structure.from15to24 +
		structure.from25to39 +
		structure.from40to54 +
		structure.from55to64 +
		seniors;

	if (total <= 0) {
		return undefined;
	}

	return {
		from15to24Share: toPercentage(structure.from15to24, total) ?? 0,
		from25to39Share: toPercentage(structure.from25to39, total) ?? 0,
		from40to54Share: toPercentage(structure.from40to54, total) ?? 0,
		from55to64Share: toPercentage(structure.from55to64, total) ?? 0,
		from65to79Share: toPercentage(structure.from65to79, total) ?? 0,
		from80Share: toPercentage(structure.from80, total) ?? 0,
		seniorShare: toPercentage(seniors, total) ?? 0,
		under15Share: toPercentage(structure.under15, total) ?? 0,
		under20Share: toPercentage(structure.under20, total) ?? 0,
		youthIndex: seniors <= 0 ? undefined : Math.round((structure.under20 / seniors) * 100),
	};
};
