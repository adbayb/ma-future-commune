import { AgeStructure } from "../../hexagon";
import type { AgeStructurePort } from "../../hexagon";
import { lookupInBatches } from "../http";
import { fetchLatestMelodiValues } from "./melodi";
import type { MelodiSource } from "./melodi";

/** Age groups (`AGE` modalities) of the census dataset, by field of the domain type. */
const AGE_GROUPS: Record<Exclude<keyof AgeStructure, "getProfile" | "year">, string> = {
	from15to24: "Y15T24",
	from25to39: "Y25T39",
	from40to54: "Y40T54",
	from55to64: "Y55T64",
	from65to79: "Y65T79",
	from80: "Y_GE80",
	under15: "Y_LT15",
	under20: "Y_LT20",
};

/** Census (recensement de la population, INSEE): population by age group. */
export class InseeMelodiAgeStructureAdapter implements AgeStructurePort {
	private readonly source: MelodiSource;

	public constructor(source: MelodiSource) {
		this.source = source;
	}

	public async findByCityCodes(cityCodes: readonly string[]) {
		const { source } = this;

		return lookupInBatches({
			batchSize: 50,
			cityCodes,
			async fetchBatch(batch) {
				const latestValues = await fetchLatestMelodiValues(source, {
					cityCodes: batch,
					dataset: "DS_RP_POPULATION_PRINC",
					filters: {
						AGE: Object.values(AGE_GROUPS),
						RP_MEASURE: ["POP"],
						SEX: ["_T"],
					},
					keyDimension: "AGE",
				});

				return latestValues.flatMap(([cityCode, { valuesByKey, year }]) => {
					const counts = Object.entries(AGE_GROUPS).map(([field, code]) => {
						return [field, valuesByKey.get(code)] as const;
					});

					// A commune missing a group would skew every share: leave it out.
					if (
						counts.some(([, count]) => {
							return count === undefined;
						})
					) {
						return [];
					}

					return [
						[
							cityCode,
							new AgeStructure({
								...Object.fromEntries(counts),
								year,
							} as ConstructorParameters<typeof AgeStructure>[0]),
						] as const,
					];
				});
			},
			source: "INSEE Melodi (population par âge)",
		});
	}
}
