import type { IncomeStatisticsPort } from "../../hexagon";
import { IncomeStatistics } from "../../hexagon";
import { lookupInBatches } from "../http";
import { fetchLatestMelodiValues } from "./melodi";
import type { MelodiSource } from "./melodi";

/** Filosofi (INSEE, DGFiP, Cnaf, Cnav, CCMSA): disposable income and poverty per commune. */
export class InseeMelodiIncomeStatisticsAdapter implements IncomeStatisticsPort {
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
					dataset: "DS_FILOSOFI_CC",
					filters: { FILOSOFI_MEASURE: ["MED_SL", "PR_MD60"] },
					keyDimension: "FILOSOFI_MEASURE",
				});

				return latestValues.map(([cityCode, { valuesByKey, year }]) => {
					const statistics = new IncomeStatistics({
						medianLivingStandard: valuesByKey.get("MED_SL"),
						povertyRate: valuesByKey.get("PR_MD60"),
						year,
					});

					return [cityCode, statistics] as const;
				});
			},
			source: "INSEE Melodi (Filosofi)",
		});
	}
}
