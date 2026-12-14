import type { TransportPort } from "../../hexagon";
import { Transport } from "../../hexagon";
import type { GetJson } from "../http";
import { lookupInBatches, toArray, toNumber, toRecord, toText } from "../http";

type PlannedTransport = NonNullable<Transport["planned"]>[number];

type TransportLine = Transport["lines"][number];

const API = "https://data.iledefrance-mobilites.fr/api/explore/v2.1/catalog/datasets";
const CURRENT_URL = `${API}/arrets-lignes/exports/json?where=${encodeURIComponent('mode in ("LocalTrain","RapidTransit","Metro","Tramway","regionalRail")')}`;
const PLANNED_URL = `${API}/projets_arrets_idf/exports/json?where=${encodeURIComponent('mode in ("métro","train","tram")')}`;
const DEPARTMENTS = new Set(["75", "77", "78", "91", "92", "93", "94", "95"]);

type Options = {
	getGeoJson: GetJson;
	getTransportJson: GetJson;
};

/** Current rail stops and planned stations in Île-de-France, by commune. */
export class IleDeFranceMobilitesTransportAdapter implements TransportPort {
	private readonly options: Options;

	public constructor(options: Options) {
		this.options = options;
	}

	private static async fetchPlanned(
		getTransportJson: GetJson,
		getGeoJson: GetJson,
	): Promise<Map<string, PlannedTransport[]>> {
		try {
			const response = await getTransportJson(PLANNED_URL);

			if (!Array.isArray(response)) {
				throw new TypeError("Liste des projets invalide");
			}

			const located = await Promise.all(
				response.map(async (item) => {
					const row = toRecord(item);
					const point = toRecord(row.geo_point_2d);
					const lat = toNumber(point.lat);
					const lon = toNumber(point.lon);
					const name = toText(row.nom_projet);
					const station = toText(row.nom_arret);
					const status = toText(row.statut);

					if (
						lat === undefined ||
						lon === undefined ||
						name === undefined ||
						status === undefined
					) {
						throw new Error("Projet sans localisation ou description");
					}

					const communes = await getGeoJson(
						`https://geo.api.gouv.fr/communes?lat=${lat}&lon=${lon}&fields=code`,
					);

					if (!Array.isArray(communes) || communes.length === 0) {
						throw new Error("Commune d'un projet introuvable");
					}

					return {
						codes: toArray(communes).flatMap((commune) => {
							const code = toText(toRecord(commune).code);

							return code === undefined ? [] : [code];
						}),
						project: { name, station: station ?? "Station en projet", status },
					};
				}),
			);

			const byCity = new Map<string, PlannedTransport[]>();

			for (const { codes, project } of located) {
				for (const code of codes) {
					const projects = byCity.get(code) ?? [];

					if (
						!projects.some((entry) => {
							return (
								entry.name === project.name &&
								entry.station === project.station &&
								entry.status === project.status
							);
						})
					) {
						projects.push(project);
					}

					byCity.set(code, projects);
				}
			}

			return byCity;
		} catch (error) {
			throw new Error("[Île-de-France Mobilités] Projets indisponibles", { cause: error });
		}
	}

	private static groupCurrent(rows: readonly unknown[]) {
		const byCity = new Map<
			string,
			Map<string, { name: string; mode: string; stations: Set<string> }>
		>();

		for (const item of rows) {
			const row = toRecord(item);
			const city = toText(row.code_insee);
			const id = toText(row.id);
			const mode = toText(row.mode);
			const name = toText(row.shortname);
			const station = toText(row.stop_name);

			if (
				city === undefined ||
				id === undefined ||
				mode === undefined ||
				name === undefined ||
				station === undefined
			) {
				continue;
			}

			const lines =
				byCity.get(city) ??
				new Map<string, { name: string; mode: string; stations: Set<string> }>();

			const line = lines.get(id) ?? { name, mode, stations: new Set<string>() };

			line.stations.add(station);
			lines.set(id, line);
			byCity.set(city, lines);
		}

		return new Map(
			Array.from(byCity, ([city, lines]): [string, TransportLine[]] => {
				return [
					city,
					Array.from(lines.values(), (line) => {
						return {
							name: line.name,
							mode: line.mode,
							stations: [...line.stations].toSorted(),
						};
					}).toSorted((left, right) => {
						return left.name.localeCompare(right.name, "fr", { numeric: true });
					}),
				];
			}),
		);
	}

	public async findByCityCodes(cityCodes: readonly string[]) {
		const codes = cityCodes.filter((code) => {
			return DEPARTMENTS.has(code.slice(0, 2));
		});

		const { getGeoJson, getTransportJson } = this.options;

		if (codes.length === 0) {
			return new Map<string, Transport>();
		}

		return lookupInBatches({
			batchSize: codes.length,
			cityCodes: codes,
			async fetchBatch(batch) {
				const current = await getTransportJson(CURRENT_URL);

				if (!Array.isArray(current)) {
					throw new TypeError("Liste des lignes invalide");
				}

				const planned = await IleDeFranceMobilitesTransportAdapter.fetchPlanned(
					getTransportJson,
					getGeoJson,
				);

				const currentByCity = IleDeFranceMobilitesTransportAdapter.groupCurrent(current);

				return batch.map((code) => {
					return [
						code,
						new Transport({
							lines: currentByCity.get(code) ?? [],
							planned: planned.get(code) ?? [],
							source: "ile-de-france-mobilites",
						}),
					] as const;
				});
			},
			missingRecords: "reject",
			source: "Île-de-France Mobilités (transports)",
		});
	}
}
