import type { HousingStockPort } from "../../hexagon";
import { HousingStock } from "../../hexagon/domain/housing-stock";
import { lookupInBatches } from "../http";
import { fetchLatestMelodiValues } from "./melodi";
import type { MelodiSource } from "./melodi";

const TOTAL = "_T";
const DWELLINGS = "DWELLINGS";
const MAIN_RESIDENCE = "DW_MAIN";
const SECONDARY_RESIDENCE = "DW_SEC_DW_OCC";
const VACANT = "DW_VAC";
const OWNER = "100";
const SOCIAL_RENTAL = "221";
const HOUSE = "1";

/** Census dwellings (INSEE): occupancy, tenure of main residences, and dwelling type. */
export class InseeMelodiHousingStockAdapter implements HousingStockPort {
	private readonly source: MelodiSource;

	public constructor(source: MelodiSource) {
		this.source = source;
	}

	public async findByCityCodes(cityCodes: readonly string[]) {
		const { source } = this;

		const fetchBreakdown = async (
			batch: readonly string[],
			keyDimension: string,
			filters: Readonly<Record<string, readonly string[]>>,
		) => {
			return new Map(
				await fetchLatestMelodiValues(source, {
					cityCodes: batch,
					dataset: "DS_RP_LOGEMENT_PRINC",
					filters: { RP_MEASURE: [DWELLINGS], ...filters },
					keyDimension,
				}),
			);
		};

		return lookupInBatches({
			batchSize: 50,
			cityCodes,
			async fetchBatch(batch) {
				// Sequential: the three queries share the INSEE rate limit anyway.
				const occupancy = await fetchBreakdown(batch, "OCS", {});

				const tenure = await fetchBreakdown(batch, "TSH", {
					OCS: [MAIN_RESIDENCE],
					TSH: [OWNER, SOCIAL_RENTAL, TOTAL],
				});

				const dwellingType = await fetchBreakdown(batch, "TDW", {
					OCS: [TOTAL],
					TDW: [HOUSE, TOTAL],
				});

				return [...occupancy].flatMap(([cityCode, { valuesByKey, year }]) => {
					const dwellings = valuesByKey.get(TOTAL);

					if (dwellings === undefined) {
						return [];
					}

					const stock = new HousingStock({
						dwellings,
						houses:
							dwellingType.get(cityCode)?.year === year
								? dwellingType.get(cityCode)?.valuesByKey.get(HOUSE)
								: undefined,
						mainResidences: valuesByKey.get(MAIN_RESIDENCE),
						ownerOccupied:
							tenure.get(cityCode)?.year === year
								? tenure.get(cityCode)?.valuesByKey.get(OWNER)
								: undefined,
						secondaryResidences: valuesByKey.get(SECONDARY_RESIDENCE),
						socialRented:
							tenure.get(cityCode)?.year === year
								? tenure.get(cityCode)?.valuesByKey.get(SOCIAL_RENTAL)
								: undefined,
						vacantDwellings: valuesByKey.get(VACANT),
						year,
					});

					return [[cityCode, stock] as const];
				});
			},
			source: "INSEE Melodi (logement)",
		});
	}
}
