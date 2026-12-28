import type { CrimeStatisticsPort } from "../../hexagon";
import { CrimeStatistics } from "../../hexagon";
import type { GetJson } from "../http";
import { lookupInBatches, toNumber, toText } from "../http";
import { fetchTabularFirstRow, fetchTabularRows, findColumn } from "./tabular";

type RecordedOffence = CrimeStatistics["offences"][number];

// "Base statistique communale de la délinquance enregistrée" (SSMSI), one row per offence and year.
const RESOURCE_ID = "44ef4323-1097-48d5-8719-3c544b55d294";
const CITY_CODE_PREFIX = "CODGEO";
// Below a threshold, counts are not published (`ndiff`) to protect victims.
const PUBLISHED = "diff";

/** Offences recorded by the police and the gendarmerie, from the data.gouv.fr tabular API. */
export class DataGouvTabularCrimeStatisticsAdapter implements CrimeStatisticsPort {
	private readonly getJson: GetJson;

	public constructor(getJson: GetJson) {
		this.getJson = getJson;
	}

	public async findByCityCodes(cityCodes: readonly string[]) {
		const { getJson } = this;

		const latestRow = await fetchTabularFirstRow(getJson, RESOURCE_ID, {
			annee__sort: "desc",
			page_size: "1",
		});

		const year = toNumber(latestRow?.annee);

		const cityCodeColumn =
			latestRow === undefined ? undefined : findColumn(latestRow, CITY_CODE_PREFIX);

		if (year === undefined || cityCodeColumn === undefined) {
			throw new Error("[SSMSI (délinquance)] Latest year or city column not found");
		}

		return lookupInBatches({
			batchSize: 10,
			cityCodes,
			async fetchBatch(batch) {
				const rows = await fetchTabularRows(getJson, RESOURCE_ID, {
					[`${cityCodeColumn}__in`]: batch.join(","),
					annee__exact: String(year),
					page_size: "200",
				});

				const rowsByCity = Map.groupBy(rows, (row) => {
					return toText(row[cityCodeColumn]) ?? "";
				});

				return Array.from(rowsByCity, ([cityCode, cityRows]) => {
					const statistics = new CrimeStatistics({
						offences: cityRows.flatMap((row): RecordedOffence[] => {
							const label = toText(row.indicateur);
							const isPublished = row.est_diffuse === PUBLISHED;

							return label === undefined
								? []
								: [
										{
											label,
											count: isPublished ? toNumber(row.nombre) : undefined,
											ratePerThousand: isPublished
												? toNumber(row.taux_pour_mille)
												: undefined,
										},
									];
						}),
						year,
					});

					return [cityCode, statistics] as const;
				});
			},
			source: "SSMSI (délinquance)",
		});
	}
}
