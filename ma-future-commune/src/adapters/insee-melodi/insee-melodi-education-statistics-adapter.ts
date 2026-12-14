import type { EducationStatisticsPort } from "../../hexagon";
import { EducationStatistics } from "../../hexagon/domain/education-statistics";
import { lookupInBatches } from "../http";
import { fetchLatestMelodiValues } from "./melodi";
import type { MelodiSource } from "./melodi";

/** Highest diploma (`EDUC` modalities) to domain levels; aggregates are fallbacks for their parts. */
const LEVELS: Record<
	Exclude<keyof EducationStatistics, "getShares" | "year">,
	readonly string[][]
> = {
	baccalaureate: [["350T351_RP"]],
	higherEducation: [["500T702_RP"], ["500_RP", "600_RP", "700_RP"]],
	noDiploma: [["001T100_RP"]],
	secondary: [["200_RP", "300_RP"]],
};

/** Census (recensement de la population, INSEE): highest diploma of people aged 15 or more. */
export class InseeMelodiEducationStatisticsAdapter implements EducationStatisticsPort {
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
					dataset: "DS_RP_DIPLOMES_PRINC",
					filters: { AGE: ["Y_GE15"], RP_MEASURE: ["POP"], SEX: ["_T"] },
					keyDimension: "EDUC",
				});

				return latestValues.map(([cityCode, { valuesByKey, year }]) => {
					const sumLevel = (alternatives: readonly string[][]) => {
						const codes = alternatives.find((candidates) => {
							return candidates.every((code) => {
								return valuesByKey.has(code);
							});
						});

						return (codes ?? []).reduce((total, code) => {
							return total + (valuesByKey.get(code) ?? 0);
						}, 0);
					};

					const statistics = new EducationStatistics({
						baccalaureate: sumLevel(LEVELS.baccalaureate),
						higherEducation: sumLevel(LEVELS.higherEducation),
						noDiploma: sumLevel(LEVELS.noDiploma),
						secondary: sumLevel(LEVELS.secondary),
						year,
					});

					return [cityCode, statistics] as const;
				});
			},
			source: "INSEE Melodi (diplômes)",
		});
	}
}
