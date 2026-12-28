import { strFromU8, unzipSync } from "fflate";
import type { TransportPort } from "../../hexagon";
import { Transport } from "../../hexagon";
import type { GetBytes, GetJson } from "../http";
import { iterateCsv, lookupInBatches, toRecord, toText } from "../http";

type TransportLine = Transport["lines"][number];

const STATIONS_URL =
	"https://ressources.data.sncf.com/api/explore/v2.1/catalog/datasets/gares-de-voyageurs/exports/json";

const TIMETABLE_URL =
	"https://eu.ftp.opendatasoft.com/sncf/plandata/Export_OpenData_SNCF_GTFS_NewTripId.zip";

const MAX_ARCHIVE_BYTES = 25_000_000;
const MAX_UNCOMPRESSED_BYTES = 256_000_000;
const CARRIAGE_RETURN = /\r$/u;
const STATION_CODE = /^StopArea:OCE(\d{8})$/u;

const FILES = new Set([
	"calendar_dates.txt",
	"routes.txt",
	"stop_times.txt",
	"stops.txt",
	"trips.txt",
]);

type CsvRows = Iterable<Record<string, string>>;

type Options = {
	getBytes: GetBytes;
	getJson: GetJson;
	today: string;
};

type Stop = { city: string; station: string };

/** SNCF train lines with scheduled stops in French communes, from the published GTFS feed. */
export class SncfTransportAdapter implements TransportPort {
	private readonly options: Options;

	public constructor(options: Options) {
		this.options = options;
	}

	private static findRoutes(rows: CsvRows) {
		const routes = new Map<string, string>();

		for (const row of rows) {
			const name = toText(row.route_long_name) ?? toText(row.route_short_name);

			if (row.route_type === "2" && row.route_id && name !== undefined) {
				routes.set(row.route_id, name);
			}
		}

		return routes;
	}

	private static findServices(rows: CsvRows, today: string) {
		const activeServices = new Set<string>();
		const date = today.replaceAll("-", "");

		for (const row of rows) {
			if (row.service_id && row.date && row.date >= date && row.exception_type === "1") {
				activeServices.add(row.service_id);
			}
		}

		return activeServices;
	}

	private static findStops(
		stations: readonly unknown[],
		cityCodes: ReadonlySet<string>,
		rows: CsvRows,
	) {
		const stationCities = new Map<string, string>();

		for (const item of stations) {
			const station = toRecord(item);
			const city = toText(station.codeinsee);

			if (city !== undefined && cityCodes.has(city)) {
				for (const code of (toText(station.codes_uic) ?? "").split(";")) {
					stationCities.set(code.trim(), city);
				}
			}
		}

		const stops = new Map<string, Stop>();

		for (const row of rows) {
			const code = STATION_CODE.exec(row.parent_station ?? "")?.[1];
			const city = code === undefined ? undefined : stationCities.get(code);

			if (city !== undefined && row.stop_id && row.stop_name) {
				stops.set(row.stop_id, { city, station: row.stop_name });
			}
		}

		return stops;
	}

	private static findTrainLines(
		stations: readonly unknown[],
		archive: Uint8Array,
		cityCodes: ReadonlySet<string>,
		today: string,
	): Map<string, Transport> {
		let totalBytes = 0;

		const files = unzipSync(archive, {
			filter: (file) => {
				if (!FILES.has(file.name)) {
					return false;
				}

				totalBytes += file.originalSize;

				if (totalBytes > MAX_UNCOMPRESSED_BYTES) {
					throw new Error("Archive SNCF décompressée trop volumineuse");
				}

				return true;
			},
		});

		const csv = (name: string, columns: readonly string[]) => {
			const file = files[name];

			if (file === undefined) {
				throw new Error(`Fichier SNCF manquant : ${name}`);
			}

			const text = strFromU8(file);
			const header = text.split("\n", 1)[0]?.replace(CARRIAGE_RETURN, "").split(",") ?? [];

			if (
				columns.some((column) => {
					return !header.includes(column);
				})
			) {
				throw new Error(`Colonnes SNCF manquantes : ${name}`);
			}

			return iterateCsv(text, ",");
		};

		const stops = SncfTransportAdapter.findStops(
			stations,
			cityCodes,
			csv("stops.txt", ["stop_id", "parent_station", "stop_name"]),
		);

		const routes = SncfTransportAdapter.findRoutes(
			csv("routes.txt", ["route_id", "route_type", "route_short_name", "route_long_name"]),
		);

		const services = SncfTransportAdapter.findServices(
			csv("calendar_dates.txt", ["service_id", "date", "exception_type"]),
			today,
		);

		const trips = SncfTransportAdapter.findTrips(
			csv("trips.txt", ["trip_id", "route_id", "service_id"]),
			routes,
			services,
		);

		return SncfTransportAdapter.groupLines(
			csv("stop_times.txt", ["trip_id", "stop_id", "pickup_type", "drop_off_type"]),
			stops,
			routes,
			trips,
		);
	}

	private static findTrips(
		rows: CsvRows,
		routes: ReadonlyMap<string, string>,
		services: ReadonlySet<string>,
	) {
		const trips = new Map<string, string>();

		for (const row of rows) {
			if (
				row.trip_id &&
				row.route_id &&
				row.service_id &&
				routes.has(row.route_id) &&
				services.has(row.service_id)
			) {
				trips.set(row.trip_id, row.route_id);
			}
		}

		return trips;
	}

	private static groupLines(
		rows: CsvRows,
		stops: ReadonlyMap<string, Stop>,
		routes: ReadonlyMap<string, string>,
		trips: ReadonlyMap<string, string>,
	): Map<string, Transport> {
		const cities = new Map<string, Map<string, { name: string; stations: Set<string> }>>();

		for (const row of rows) {
			if (row.pickup_type === "1" && row.drop_off_type === "1") {
				continue;
			}

			const stop = stops.get(row.stop_id ?? "");
			const route = trips.get(row.trip_id ?? "");
			const name = route === undefined ? undefined : routes.get(route);

			if (stop === undefined || route === undefined || name === undefined) {
				continue;
			}

			const lines =
				cities.get(stop.city) ?? new Map<string, { name: string; stations: Set<string> }>();

			const line = lines.get(name) ?? { name, stations: new Set<string>() };

			line.stations.add(stop.station);
			lines.set(name, line);
			cities.set(stop.city, lines);
		}

		return new Map(
			Array.from(cities, ([city, lines]): [string, Transport] => {
				const trainLines: TransportLine[] = Array.from(lines.values(), (line) => {
					return {
						name: line.name,
						mode: "Train",
						stations: [...line.stations].toSorted(),
					};
				}).toSorted((left, right) => {
					return left.name.localeCompare(right.name, "fr");
				});

				return [
					city,
					new Transport({ lines: trainLines, planned: undefined, source: "sncf" }),
				];
			}),
		);
	}

	public async findByCityCodes(cityCodes: readonly string[]) {
		const { getBytes, getJson, today } = this.options;

		return lookupInBatches({
			batchSize: Math.max(cityCodes.length, 1),
			cityCodes,
			async fetchBatch(batch) {
				const [stations, archive] = await Promise.all([
					getJson(STATIONS_URL),
					getBytes(TIMETABLE_URL),
				]);

				if (!Array.isArray(stations) || archive.byteLength > MAX_ARCHIVE_BYTES) {
					throw new Error("Données SNCF invalides ou archive trop volumineuse");
				}

				return SncfTransportAdapter.findTrainLines(
					stations,
					archive,
					new Set(batch),
					today,
				);
			},
			missingRecords: "reject",
			source: "SNCF (transports)",
		});
	}
}
