import type { Commuting } from "../../hexagon/domain/commuting";
import type { CommutingPort } from "../../hexagon/ports/driven/commuting-port";
import { lookupInBatches } from "../http";
import { fetchLatestMelodiValues } from "./melodi";
import type { MelodiSource } from "./melodi";

const DATASET = "DS_RP_NAVETTES_PRINC";
const TOTAL = "_T";
// Mode of transport (`TRANS`).
const NO_TRANSPORT = "1";
const WALKING = "2";
const CYCLING = "3";
const TWO_WHEELERS = "4";
const CAR = "5";
const PUBLIC_TRANSPORT = "6";
// Place of work (`WORK_AREA`).
const IN_CITY = "10";
const IN_DEPARTMENT = "21";
const IN_REGION = "22";
const IN_OTHER_REGION = "23";
const OUTSIDE_METROPOLE = "24T30";
const MODES = [NO_TRANSPORT, WALKING, CYCLING, TWO_WHEELERS, CAR, PUBLIC_TRANSPORT];
const WORK_AREAS = [IN_CITY, IN_DEPARTMENT, IN_REGION, IN_OTHER_REGION, OUTSIDE_METROPOLE];
const EMPLOYED = "1";

/**
 * Census (recensement de la population, INSEE): employed residents aged 15 or more by main
 * commuting mode and by place of work. Paris, Lyon, and Marseille are published as single communes
 * (75056, 69123, 13055).
 */
export class InseeMelodiCommutingAdapter implements CommutingPort {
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
				const common = { AGE: ["Y_GE15"], EMPSTA_ENQ: [EMPLOYED], RP_MEASURE: ["POP"] };

				const [byMode, byWorkArea] = await Promise.all([
					fetchLatestMelodiValues(source, {
						cityCodes: batch,
						dataset: DATASET,
						filters: { ...common, TRANS: [...MODES, TOTAL], WORK_AREA: [TOTAL] },
						keyDimension: "TRANS",
					}),
					fetchLatestMelodiValues(source, {
						cityCodes: batch,
						dataset: DATASET,
						filters: { ...common, TRANS: [TOTAL], WORK_AREA: [...WORK_AREAS, TOTAL] },
						keyDimension: "WORK_AREA",
					}),
				]);

				const workAreas = new Map(byWorkArea);

				return byMode.flatMap(([cityCode, { valuesByKey: modes, year }]) => {
					const places = workAreas.get(cityCode);
					const employedResidents = modes.get(TOTAL);

					if (
						places === undefined ||
						places.year !== year ||
						employedResidents === undefined ||
						employedResidents <= 0
					) {
						return [];
					}

					const mode = (key: string) => {
						return Math.round(modes.get(key) ?? 0);
					};

					const place = (key: string) => {
						return Math.round(places.valuesByKey.get(key) ?? 0);
					};

					const commuting: Commuting = {
						car: mode(CAR),
						cycling: mode(CYCLING),
						employedResidents: Math.round(employedResidents),
						noTransport: mode(NO_TRANSPORT),
						publicTransport: mode(PUBLIC_TRANSPORT),
						twoWheelers: mode(TWO_WHEELERS),
						walking: mode(WALKING),
						workElsewhere: place(IN_OTHER_REGION) + place(OUTSIDE_METROPOLE),
						workInCity: place(IN_CITY),
						workInDepartment: place(IN_DEPARTMENT),
						workInRegion: place(IN_REGION),
						year,
					};

					return [[cityCode, commuting] as const];
				});
			},
			source: "INSEE Melodi (navettes domicile-travail)",
		});
	}
}
