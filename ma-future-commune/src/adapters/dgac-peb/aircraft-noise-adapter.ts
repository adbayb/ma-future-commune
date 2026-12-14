import type { AircraftNoise } from "../../hexagon/domain/aircraft-noise";
import type { AircraftNoisePort } from "../../hexagon/ports/driven/aircraft-noise-port";
import type { GetJson } from "../http";
import { lookupInBatches, toArray, toRecord, toText } from "../http";
import type { Polygon } from "./geometry";
import { estimateOverlapShare, intersects, toPolygons } from "./geometry";

// Noise exposure plans (PEB) of the metropolitan airports (DGAC), published once on data.gouv.fr (2020).
const ZONE_BASE_URL =
	"https://static.data.gouv.fr/resources/zonage-des-plan-dexposition-au-bruit-peb";

// From the strongest to the weakest zone, so the first match is the strongest.
const ZONE_FILES = [
	["A", "20200602-202334/c-dgac-peb-metro-za.geojson"],
	["B", "20200602-202306/c-dgac-peb-metro-zb.geojson"],
	["C", "20200602-202327/c-dgac-peb-metro-zc.geojson"],
	["D", "20200602-202316/c-dgac-peb-metro-zd.geojson"],
] as const;

const COMMUNES_URL = "https://geo.api.gouv.fr/communes";
const DATA_YEAR = 2020;

type AirportZone = { airport: string; polygon: Polygon; zone: Zone };

type Zone = AircraftNoise["zone"];

// Lambert-93 (EPSG:2154) parameters, GRS80 ellipsoid.
const ECCENTRICITY = 0.0818191910428158;
const SEMI_MAJOR_AXIS_M = 6_378_137;
const FALSE_EASTING_M = 700_000;
const FALSE_NORTHING_M = 6_600_000;
const ORIGIN_LONGITUDE = (3 * Math.PI) / 180;

const [PARALLEL_1, PARALLEL_2, ORIGIN_LATITUDE] = [44, 49, 46.5].map((degrees) => {
	return (degrees * Math.PI) / 180;
}) as [number, number, number];

const toM = (latitude: number) => {
	return Math.cos(latitude) / Math.sqrt(1 - (ECCENTRICITY * Math.sin(latitude)) ** 2);
};

const toT = (latitude: number) => {
	const sin = ECCENTRICITY * Math.sin(latitude);

	return Math.tan(Math.PI / 4 - latitude / 2) / ((1 - sin) / (1 + sin)) ** (ECCENTRICITY / 2);
};

const CONE_CONSTANT =
	(Math.log(toM(PARALLEL_1)) - Math.log(toM(PARALLEL_2))) /
	(Math.log(toT(PARALLEL_1)) - Math.log(toT(PARALLEL_2)));

const SCALE = toM(PARALLEL_1) / (CONE_CONSTANT * toT(PARALLEL_1) ** CONE_CONSTANT);
const ORIGIN_RADIUS = SEMI_MAJOR_AXIS_M * SCALE * toT(ORIGIN_LATITUDE) ** CONE_CONSTANT;

/**
 * Noise exposure plans (PEB) of the airports (DGAC, data.gouv.fr dataset "Zonage des Plan
 * d'Exposition au Bruit", metropolitan France only, 2020): a commune is exposed to the strongest
 * zone (A to D) whose polygon intersects its contour from the API Découpage administratif. Zones
 * are reprojected from Lambert-93 to WGS84 once; contours are fetched per department. Communes
 * outside every zone are omitted.
 */
export class DgacPebAircraftNoiseAdapter implements AircraftNoisePort {
	private readonly getJson: GetJson;

	private zones: Promise<readonly AirportZone[]> | undefined;

	public constructor(getJson: GetJson) {
		this.getJson = getJson;
	}

	// Departments (`2A`, `97X` for overseas) the requested communes belong to.
	private static toDepartmentCode(cityCode: string) {
		return cityCode.startsWith("97") ? cityCode.slice(0, 3) : cityCode.slice(0, 2);
	}

	private static toEntry(
		feature: Record<string, unknown>,
		zones: readonly AirportZone[],
		requested: ReadonlySet<string>,
	) {
		const cityCode = toText(toRecord(feature.properties).code);

		if (cityCode === undefined || !requested.has(cityCode)) {
			return undefined;
		}

		const polygons = toPolygons(toRecord(feature.geometry));

		const matches = zones.filter(({ polygon }) => {
			return polygons.some((contour) => {
				return intersects(contour, polygon);
			});
		});

		const strongest = matches[0]?.zone;

		if (strongest === undefined) {
			return undefined;
		}

		const noise: AircraftNoise = {
			airports: [
				...new Set(
					matches.map(({ airport }) => {
						return airport;
					}),
				),
			].toSorted(),
			exposedAreaPercentage: Math.round(
				100 *
					estimateOverlapShare(
						polygons,
						matches
							.filter(({ zone }) => {
								return zone === strongest;
							})
							.map(({ polygon }) => {
								return polygon;
							}),
					),
			),
			year: DATA_YEAR,
			zone: strongest,
		};

		return [cityCode, noise] as const;
	}

	/*
	 * Inverse Lambert-93 projection (EPSG:2154) to WGS84 longitude/latitude (degrees): the zone files
	 * are published in Lambert-93, the commune contours in WGS84.
	 */
	private static toLongitudeLatitude([easting, northing]: readonly [number, number]) {
		const dx = easting - FALSE_EASTING_M;
		const dy = ORIGIN_RADIUS - (northing - FALSE_NORTHING_M);
		const radius = Math.sign(CONE_CONSTANT) * Math.hypot(dx, dy);
		const t = (radius / (SEMI_MAJOR_AXIS_M * SCALE)) ** (1 / CONE_CONSTANT);
		const longitude = Math.atan2(dx, dy) / CONE_CONSTANT + ORIGIN_LONGITUDE;
		let latitude = Math.PI / 2 - 2 * Math.atan(t);

		for (let iteration = 0; iteration < 8; iteration += 1) {
			const sin = ECCENTRICITY * Math.sin(latitude);

			latitude =
				Math.PI / 2 - 2 * Math.atan(t * ((1 - sin) / (1 + sin)) ** (ECCENTRICITY / 2));
		}

		return [(longitude * 180) / Math.PI, (latitude * 180) / Math.PI] as const;
	}

	public async findByCityCodes(cityCodes: readonly string[]) {
		this.zones ??= this.fetchZones();

		const zones = await this.zones;
		const { getJson } = this;

		const departments = [
			...new Set(
				cityCodes.map((cityCode) => {
					return DgacPebAircraftNoiseAdapter.toDepartmentCode(cityCode);
				}),
			),
		];

		return lookupInBatches({
			batchSize: Math.max(cityCodes.length, 1),
			cityCodes,
			async fetchBatch(batch) {
				const requested = new Set(batch);
				const entries: (readonly [string, AircraftNoise])[] = [];

				// One department at a time keeps the contours (a few MB each) out of memory afterwards.
				for (const department of departments) {
					const collection = toRecord(
						await getJson(
							`${COMMUNES_URL}?codeDepartement=${department}&fields=code&format=geojson&geometry=contour`,
						),
					);

					for (const commune of toArray(collection.features)) {
						const entry = DgacPebAircraftNoiseAdapter.toEntry(
							toRecord(commune),
							zones,
							requested,
						);

						if (entry !== undefined) {
							entries.push(entry);
						}
					}
				}

				return entries;
			},
			missingRecords: "reject",
			source: "DGAC (PEB)",
		});
	}

	private async fetchZones() {
		const { getJson } = this;

		const files = await Promise.all(
			ZONE_FILES.map(async ([zone, path]) => {
				const collection = toRecord(await getJson(`${ZONE_BASE_URL}/${path}`));

				return toArray(collection.features).flatMap((feature) => {
					const { geometry, properties } = toRecord(feature);
					const airport = toText(toRecord(properties).NOM);

					return airport === undefined
						? []
						: toPolygons(toRecord(geometry), (point) => {
								return DgacPebAircraftNoiseAdapter.toLongitudeLatitude(point);
							}).map((polygon) => {
								return { airport, polygon, zone };
							});
				});
			}),
		);

		return files.flat();
	}
}
