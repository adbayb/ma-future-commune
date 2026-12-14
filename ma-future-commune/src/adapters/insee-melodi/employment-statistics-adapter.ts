import type { EmploymentStatisticsPort } from "../../hexagon";
import { EmploymentStatistics } from "../../hexagon/domain/employment-statistics";
import { lookupInBatches } from "../http";
import { fetchLatestMelodiValues } from "./melodi";
import type { MelodiSource } from "./melodi";

const ACTIVE = "1T2";
const UNEMPLOYED = "2";

/** Census (recensement de la population, INSEE): labour force aged 15 to 64. */
export class InseeMelodiEmploymentStatisticsAdapter implements EmploymentStatisticsPort {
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
					dataset: "DS_RP_EMPLOI_LR_PRINC",
					filters: {
						AGE: ["Y15T64"],
						EMPSTA_ENQ: [ACTIVE, UNEMPLOYED],
						RP_MEASURE: ["POP"],
						SEX: ["_T"],
					},
					keyDimension: "EMPSTA_ENQ",
				});

				return latestValues.flatMap(([cityCode, { valuesByKey, year }]) => {
					const activePopulation = valuesByKey.get(ACTIVE);
					const unemployedPopulation = valuesByKey.get(UNEMPLOYED);

					if (activePopulation === undefined || unemployedPopulation === undefined) {
						return [];
					}

					const statistics = new EmploymentStatistics({
						activePopulation,
						unemployedPopulation,
						year,
					});

					return [[cityCode, statistics] as const];
				});
			},
			source: "INSEE Melodi (emploi)",
		});
	}
}
