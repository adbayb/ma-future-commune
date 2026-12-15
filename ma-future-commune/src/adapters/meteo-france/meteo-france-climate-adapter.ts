import { Climate } from "../../hexagon/domain/climate";
import type { ClimatePort } from "../../hexagon/ports/driven/climate-port";
import type { GetJson, GetText } from "../http";
import { lookupInBatches, toArray, toNumber, toRecord, toText } from "../http";

// Fiches climatologiques (Météo-France): monthly and annual statistics of each station.
const FICHES_URL = "https://meteofrance.s3.sbg.io.cloud.ovh.net/data/synchro_ftp/REF_STATION";
const STATIONS_URL = `${FICHES_URL}/liste_fiches_clim.geojson`;
const COMMUNES_URL = "https://geo.api.gouv.fr/communes?fields=code,centre&format=json";
// Beyond these distances a station says nothing about the commune (overseas communes, islands).
const MAX_STATION_DISTANCE_KM = 100;
const MAX_SUNSHINE_STATION_DISTANCE_KM = 150;
const EARTH_RADIUS_KM = 6371;
const LINE_BREAK_PATTERN = /\r?\n/u;
const TRAILING_SPACES_PATTERN = /\s+$/u;
const PERIOD_PATTERN = /période (\d{4}-\d{4})/u;
const ALTITUDE_PATTERN = /alt : (-?\d+)m/u;
const THRESHOLD_LABEL_PATTERN = /^T[xn] /u;
const FROST_DAYS_PATTERN = /^Tn <=\s+0°C/u;
const HOT_DAYS_PATTERN = /^Tx >=\s+30°C/u;
const MAX_STATION_FAILURE_SHARE = 0.05;
// Closed stations (e.g. a Réunion station measured until 2004) do not describe today's climate.
const MIN_PERIOD_END_YEAR = 2015;
// Sheets state a period only when it differs from the standard normals.
const DEFAULT_PERIOD = "1991-2020";

type ClimateAdapterOptions = {
	/** Fetches the stations list and the commune centers. */
	getJson: GetJson;
	/** Fetches the station sheets, one request per station: bound its concurrency. */
	getText: GetText;
};

type Point = { readonly latitude: number; readonly longitude: number };

type Station = Point & {
	readonly name: string;
	readonly altitudeM: number | undefined;
	readonly annualRainfallMm: number;
	readonly frostDaysPerYear: number | undefined;
	readonly hotDaysPerYear: number | undefined;
	readonly meanTemperatureCelsius: number;
	readonly period: string;
};

type SunshineStation = Point & { readonly sunshineHoursPerYear: number };

/**
 * Climate normals of the nearest weather station, from the Météo-France "Fiches climatologiques"
 * (one sheet per station, about 1,500 stations of which about 700 measure temperature). Each
 * commune takes the nearest station (distance from the commune center), and the sunshine of the
 * nearest station measuring it. Stations and sheets are fetched once per run.
 */
export class MeteoFranceClimateAdapter implements ClimatePort {
	private readonly options: ClimateAdapterOptions;

	public constructor(options: ClimateAdapterOptions) {
		this.options = options;
	}

	private static describe(error: unknown): string {
		if (!(error instanceof Error)) {
			return String(error);
		}

		return error.cause === undefined
			? error.message
			: `${error.message} (${MeteoFranceClimateAdapter.describe(error.cause)})`;
	}

	private static findNearest<Candidate extends Point>(
		center: Point,
		candidates: readonly Candidate[],
		maxDistanceKm: number,
	) {
		let nearest: undefined | { candidate: Candidate; distanceKm: number };

		for (const candidate of candidates) {
			const distanceKm = MeteoFranceClimateAdapter.getDistanceKm(center, candidate);

			if (
				distanceKm <= maxDistanceKm &&
				(nearest === undefined || distanceKm < nearest.distanceKm)
			) {
				nearest = { candidate, distanceKm };
			}
		}

		return nearest;
	}

	private static getAnnualValueOfBlock(lines: readonly string[], title: string) {
		const [first, second] = MeteoFranceClimateAdapter.getBlock(lines, title);

		return MeteoFranceClimateAdapter.toAnnualValue(
			first?.startsWith("Statistiques") ? second : first,
		);
	}

	private static getAnnualValueOfRow(lines: readonly string[], pattern: RegExp) {
		return MeteoFranceClimateAdapter.toAnnualValue(
			lines.find((line) => {
				return pattern.test(line);
			}),
		);
	}

	/*
	 * Sheet layout (`;`-separated, UTF-8): a title line, an optional `Statistiques établies sur la
	 * période AAAA-AAAA;` line, then the monthly row whose last value is the year. `.` means zero and
	 * `-` a missing value.
	 */
	private static getBlock(lines: readonly string[], title: string) {
		const index = lines.findIndex((line) => {
			return line.startsWith(title);
		});

		return index === -1 ? [] : lines.slice(index + 1, index + 3);
	}

	/**
	 * Great-circle distance (haversine).
	 *
	 * @param from - The first point.
	 * @param to - The second point.
	 * @returns The distance in km.
	 */
	private static getDistanceKm(from: Point, to: Point) {
		const deltaLatitude = MeteoFranceClimateAdapter.toRadians(to.latitude - from.latitude);
		const deltaLongitude = MeteoFranceClimateAdapter.toRadians(to.longitude - from.longitude);

		const a =
			Math.sin(deltaLatitude / 2) ** 2 +
			Math.cos(MeteoFranceClimateAdapter.toRadians(from.latitude)) *
				Math.cos(MeteoFranceClimateAdapter.toRadians(to.latitude)) *
				Math.sin(deltaLongitude / 2) ** 2;

		return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(a));
	}

	private static parseSheet(
		text: string,
		location: Point,
	): { station?: Station; sunshine?: SunshineStation } {
		const lines = text.split(LINE_BREAK_PATTERN);

		const meanTemperatureCelsius = MeteoFranceClimateAdapter.getAnnualValueOfBlock(
			lines,
			"Température moyenne (Moyenne",
		);

		const annualRainfallMm = MeteoFranceClimateAdapter.getAnnualValueOfBlock(
			lines,
			"Précipitations : Hauteur moyenne mensuelle",
		);

		const sunshineHoursPerYear = MeteoFranceClimateAdapter.getAnnualValueOfBlock(
			lines,
			"Durée d'insolation (Moyenne",
		);

		const sunshine =
			sunshineHoursPerYear === undefined
				? {}
				: { sunshine: { ...location, sunshineHoursPerYear } };

		const period =
			PERIOD_PATTERN.exec(
				MeteoFranceClimateAdapter.getBlock(lines, "Température moyenne (Moyenne")[0] ?? "",
			)?.[1] ?? DEFAULT_PERIOD;

		if (
			meanTemperatureCelsius === undefined ||
			annualRainfallMm === undefined ||
			Number(period.slice(-4)) < MIN_PERIOD_END_YEAR
		) {
			return sunshine;
		}

		const header =
			lines.find((line) => {
				return line.includes("Indicatif");
			}) ?? "";

		const altitude = ALTITUDE_PATTERN.exec(header)?.[1];

		return {
			...sunshine,
			station: {
				...location,
				name: header.split("Indicatif")[0]?.replace(TRAILING_SPACES_PATTERN, "") ?? "",
				altitudeM: altitude === undefined ? undefined : Number(altitude),
				annualRainfallMm,
				frostDaysPerYear: MeteoFranceClimateAdapter.getAnnualValueOfRow(
					lines,
					FROST_DAYS_PATTERN,
				),
				hotDaysPerYear: MeteoFranceClimateAdapter.getAnnualValueOfRow(
					lines,
					HOT_DAYS_PATTERN,
				),
				meanTemperatureCelsius,
				period,
			},
		};
	}

	private static roundKm(distanceKm: number) {
		return Math.round(distanceKm * 10) / 10;
	}

	private static toAnnualValue(line: string | undefined) {
		// Only value rows have an empty (or `Tx`/`Tn` threshold) label, unlike `Données non disponibles;`.
		const cells = (line ?? "").split(";").map((cell) => {
			return cell.trim();
		});

		if (cells[0] !== "" && !THRESHOLD_LABEL_PATTERN.test(cells[0] ?? "")) {
			return undefined;
		}

		const annual = cells.at(-2);

		if (annual === ".") {
			return 0;
		}

		return annual === undefined || annual === "" || annual === "-"
			? undefined
			: toNumber(annual);
	}

	private static toClimate(
		center: Point,
		stations: readonly Station[],
		sunshineStations: readonly SunshineStation[],
	): Climate | undefined {
		const nearest = MeteoFranceClimateAdapter.findNearest(
			center,
			stations,
			MAX_STATION_DISTANCE_KM,
		);

		if (nearest === undefined) {
			return undefined;
		}

		const { candidate: station } = nearest;

		const sunshine = MeteoFranceClimateAdapter.findNearest(
			center,
			sunshineStations,
			MAX_SUNSHINE_STATION_DISTANCE_KM,
		);

		return new Climate({
			annualRainfallMm: station.annualRainfallMm,
			frostDaysPerYear: station.frostDaysPerYear,
			hotDaysPerYear: station.hotDaysPerYear,
			meanTemperatureCelsius: station.meanTemperatureCelsius,
			period: station.period,
			stationAltitudeM: station.altitudeM,
			stationDistanceKm: MeteoFranceClimateAdapter.roundKm(nearest.distanceKm),
			stationName: station.name,
			sunshineHoursPerYear: sunshine?.candidate.sunshineHoursPerYear,
			sunshineStationDistanceKm:
				sunshine === undefined
					? undefined
					: MeteoFranceClimateAdapter.roundKm(sunshine.distanceKm),
		});
	}

	private static toPoint(value: unknown): Point | undefined {
		const [longitude, latitude] = toArray(toRecord(value).coordinates);

		return typeof longitude === "number" && typeof latitude === "number"
			? { latitude, longitude }
			: undefined;
	}

	private static toRadians(degrees: number) {
		return (degrees * Math.PI) / 180;
	}

	public async findByCityCodes(cityCodes: readonly string[]) {
		const { getJson } = this.options;

		return lookupInBatches({
			batchSize: Math.max(cityCodes.length, 1),
			cityCodes,
			fetchBatch: async (batch) => {
				const requested = new Set(batch);

				const [sheets, communes] = await Promise.all([
					this.fetchStations(),
					getJson(COMMUNES_URL),
				]);

				const stations = sheets.flatMap(({ station }) => {
					return station ? [station] : [];
				});

				const sunshineStations = sheets.flatMap(({ sunshine }) => {
					return sunshine ? [sunshine] : [];
				});

				return toArray(communes).flatMap((commune) => {
					const { centre, code } = toRecord(commune);
					const cityCode = toText(code);
					const center = MeteoFranceClimateAdapter.toPoint(centre);

					if (
						cityCode === undefined ||
						center === undefined ||
						!requested.has(cityCode)
					) {
						return [];
					}

					const climate = MeteoFranceClimateAdapter.toClimate(
						center,
						stations,
						sunshineStations,
					);

					return climate === undefined ? [] : [[cityCode, climate] as const];
				});
			},
			missingRecords: "reject",
			source: "Météo-France (climat)",
		});
	}

	private async fetchStations() {
		const { getJson, getText } = this.options;
		const features = toArray(toRecord(await getJson(STATIONS_URL)).features);
		let failures = 0;

		const sheets = await Promise.all(
			features.map(async (feature) => {
				const { geometry, properties } = toRecord(feature);
				const id = toText(toRecord(properties).num);
				const location = MeteoFranceClimateAdapter.toPoint(geometry);

				if (id === undefined || location === undefined) {
					return {};
				}

				try {
					return MeteoFranceClimateAdapter.parseSheet(
						await getText(`${FICHES_URL}/FICHECLIM_${id}.data`),
						location,
					);
				} catch (error) {
					failures += 1;

					console.warn(
						`[Météo-France (climat)] Sheet unavailable for ${id}: ${MeteoFranceClimateAdapter.describe(error)}`,
					);

					return {};
				}
			}),
		);

		if (failures > features.length * MAX_STATION_FAILURE_SHARE) {
			throw new Error(`[Météo-France (climat)] ${failures} station sheets unavailable`);
		}

		return sheets;
	}
}
