import { BuildingPermits } from "../../hexagon";
import type { BuildingPermitsPort } from "../../hexagon";
import type { GetText } from "../http";
import { HttpError, iterateCsv, lookupInBatches, toNumber } from "../http";

/*
 * "Logements autorisés et commencés, séries mensuelles communales" (SDES, base Sitadel), served by
 * the DiDo API. Rows are monthly per commune and dwelling type, keyed by municipality (Paris, Lyon
 * and Marseille are not split by arrondissement). The server filters without an index, so the
 * whole period is requested once rather than per commune.
 */
const FILE_URL =
	"https://data.statistiques.developpement-durable.gouv.fr/dido/api/v1/datafiles/577a8a66-4157-4787-b00a-031b61afea61";

const YEAR_COUNT = 5;
const MONTHS_PER_YEAR = 12;
// December is published at the end of January; wait for March to be safe before using the year.
const FIRST_MONTH_WITH_LAST_YEAR = 2;
const ALL_TYPES = "Tous Logements";
const COLLECTIVE_TYPE = "Collectif";
const VINTAGE_PATTERN = /^\d{4}-\d{2}$/u;

type Totals = {
	authorisedCollectiveDwellings: number;
	authorisedDwellings: number;
	months: number;
	startedDwellings: number;
};

/** Dwellings authorised and started per year over the last full years, from a single national query. */
export class SdesSitadelBuildingPermitsAdapter implements BuildingPermitsPort {
	private readonly getText: GetText;

	private readonly now: () => Date;

	public constructor(
		getText: GetText,
		now: () => Date = () => {
			return new Date();
		},
	) {
		this.getText = getText;
		this.now = now;
	}

	private static createTotals(): Totals {
		return {
			authorisedCollectiveDwellings: 0,
			authorisedDwellings: 0,
			months: 0,
			startedDwellings: 0,
		};
	}

	private static async getCsv(getText: GetText, query: URLSearchParams, today: Date) {
		try {
			return await getText(`${FILE_URL}/csv?${query.toString()}`);
		} catch (error) {
			if (!(error instanceof HttpError) || error.status !== 400) {
				throw error;
			}

			let previousVintage: string | undefined;

			try {
				const metadata: unknown = JSON.parse(await getText(FILE_URL));

				if (
					typeof metadata === "object" &&
					metadata !== null &&
					"date_diffusion" in metadata &&
					typeof metadata.date_diffusion === "string" &&
					Date.parse(metadata.date_diffusion) > today.getTime() &&
					"next_millesime_href" in metadata &&
					typeof metadata.next_millesime_href === "string"
				) {
					previousVintage =
						new URL(metadata.next_millesime_href).searchParams.get(
							"datafileMillesime",
						) ?? undefined;
				}
			} catch {
				throw error;
			}

			if (previousVintage === undefined || !VINTAGE_PATTERN.test(previousVintage)) {
				throw error;
			}

			query.set("millesime", previousVintage);

			return getText(`${FILE_URL}/csv?${query.toString()}`);
		}
	}

	public async findByCityCodes(cityCodes: readonly string[]) {
		const { getText, now } = this;
		const today = now();

		const lastYear =
			today.getUTCFullYear() - (today.getUTCMonth() >= FIRST_MONTH_WITH_LAST_YEAR ? 1 : 2);

		const years = Array.from({ length: YEAR_COUNT }, (_, index) => {
			return lastYear - YEAR_COUNT + 1 + index;
		});

		return lookupInBatches({
			batchSize: Math.max(cityCodes.length, 1),
			cityCodes,
			async fetchBatch(batch) {
				const requested = new Set(batch);

				const query = new URLSearchParams({
					ANNEE: `in:${years.join(",")}`,
					TYPE_LGT: `in:${ALL_TYPES},${COLLECTIVE_TYPE}`,
				});

				const text = await SdesSitadelBuildingPermitsAdapter.getCsv(getText, query, today);
				const totalsByCity = new Map<string, Map<number, Totals>>();

				// Streamed: the five years amount to about 4 million rows (170 MB).
				for (const row of iterateCsv(text, ";")) {
					const cityCode = row.CODE_INSEE ?? "";
					const year = toNumber(row.ANNEE);
					const authorised = toNumber(row.LOG_AUT);

					if (
						!requested.has(cityCode) ||
						year === undefined ||
						authorised === undefined
					) {
						continue;
					}

					const totalsByYear = totalsByCity.get(cityCode) ?? new Map<number, Totals>();

					const totals =
						totalsByYear.get(year) ?? SdesSitadelBuildingPermitsAdapter.createTotals();

					if (row.TYPE_LGT === COLLECTIVE_TYPE) {
						totals.authorisedCollectiveDwellings += authorised;
					} else {
						totals.authorisedDwellings += authorised;
						totals.startedDwellings += toNumber(row.LOG_COM) ?? 0;
						totals.months += 1;
					}

					totalsByYear.set(year, totals);
					totalsByCity.set(cityCode, totalsByYear);
				}

				return [...totalsByCity].flatMap(([cityCode, totalsByYear]) => {
					const permits = new BuildingPermits({
						years: years.flatMap((year) => {
							const totals = totalsByYear.get(year);

							return totals?.months === MONTHS_PER_YEAR
								? [
										{
											authorisedCollectiveDwellings:
												totals.authorisedCollectiveDwellings,
											authorisedDwellings: totals.authorisedDwellings,
											startedDwellings: totals.startedDwellings,
											year,
										},
									]
								: [];
						}),
					});

					return permits.years.length === 0 ? [] : [[cityCode, permits] as const];
				});
			},
			missingRecords: "reject",
			source: "SDES Sitadel (permis)",
		});
	}
}
