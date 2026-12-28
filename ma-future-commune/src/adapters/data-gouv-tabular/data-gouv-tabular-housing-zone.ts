import { HousingZone } from "../../hexagon";
import type { HousingZonePort } from "../../hexagon";
import type { GetJson } from "../http";
import { lookupInBatches, toText } from "../http";
import { fetchTabularRows, findColumn } from "./tabular";

// "Liste des communes selon le zonage ABC" (Ministère chargé du logement), whole territory.
const RESOURCE_ID = "13f7282b-8a25-43ab-9713-8bb4e476df55";
const ZONES: ReadonlySet<string> = new Set<string>(["A", "Abis", "B1", "B2", "C"]);

/** Zoning ABC of housing market tension, from the data.gouv.fr tabular API. */
export class DataGouvTabularHousingZoneAdapter implements HousingZonePort {
	private readonly getJson: GetJson;

	public constructor(getJson: GetJson) {
		this.getJson = getJson;
	}

	private static isHousingZone(value: string | undefined): value is HousingZone["code"] {
		return value !== undefined && ZONES.has(value);
	}

	public async findByCityCodes(cityCodes: readonly string[]) {
		const { getJson } = this;

		return lookupInBatches({
			batchSize: 50,
			cityCodes,
			async fetchBatch(batch) {
				const rows = await fetchTabularRows(getJson, RESOURCE_ID, {
					CODGEO__in: batch.join(","),
					page_size: "50",
				});

				return rows.flatMap((row) => {
					const cityCode = toText(row.CODGEO);
					const zoneColumn = findColumn(row, "Zonage ABC");
					const zone = zoneColumn === undefined ? undefined : toText(row[zoneColumn]);

					return cityCode === undefined ||
						!DataGouvTabularHousingZoneAdapter.isHousingZone(zone)
						? []
						: [[cityCode, new HousingZone({ code: zone })] as const];
				});
			},
			source: "Zonage ABC",
		});
	}
}
