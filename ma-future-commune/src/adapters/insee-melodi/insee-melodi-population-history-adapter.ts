import { PopulationHistory } from "../../hexagon";
import type { PopulationHistoryPort } from "../../hexagon";
import { lookupInBatches } from "../http";
import type { MelodiSource } from "./melodi";

const MUNICIPAL_POPULATION = "PMUN";

/** Historical census populations (INSEE) since 1968, in the current commune boundaries. */
export class InseeMelodiPopulationHistoryAdapter implements PopulationHistoryPort {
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
				const observations = await source({
					cityCodes: batch,
					dataset: "DS_POPULATIONS_HISTORIQUES",
					filters: { POPREF_MEASURE: [MUNICIPAL_POPULATION] },
					keyDimension: "POPREF_MEASURE",
				});

				const observationsByCity = Map.groupBy(observations, (observation) => {
					return observation.cityCode;
				});

				return Array.from(observationsByCity, ([cityCode, cityObservations]) => {
					const history = new PopulationHistory({
						populationByYear: new Map(
							cityObservations.map((observation) => {
								return [observation.year, observation.value];
							}),
						),
					});

					return [cityCode, history] as const;
				});
			},
			source: "INSEE Melodi (populations historiques)",
		});
	}
}
