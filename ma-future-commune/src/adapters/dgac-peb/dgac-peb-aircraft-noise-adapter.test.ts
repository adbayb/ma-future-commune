import { describe, expect, test, vi } from "vitest";
import type { GetJson } from "../http";
import { DgacPebAircraftNoiseAdapter } from "./dgac-peb-aircraft-noise-adapter";

// Lambert-93 square of 2 km around the Agen airport reference point (about 0.59 E, 44.17 N).
const toSquare = (x: number, y: number, half: number) => {
	return [
		[
			[x - half, y - half],
			[x + half, y - half],
			[x + half, y + half],
			[x - half, y + half],
			[x - half, y - half],
		],
	];
};

const toZoneFile = (zone: string, half: number) => {
	return {
		features: [
			{
				geometry: { coordinates: toSquare(507_375, 6_344_684, half), type: "Polygon" },
				properties: { CODE_OACI: "LFBA", NOM: "AGEN LA GARENNE", ZONE: zone },
			},
		],
		type: "FeatureCollection",
	};
};

const toCommune = (code: string, longitude: number, latitude: number, half: number) => {
	return {
		geometry: {
			coordinates: [
				[
					[longitude - half, latitude - half],
					[longitude + half, latitude - half],
					[longitude + half, latitude + half],
					[longitude - half, latitude + half],
					[longitude - half, latitude - half],
				],
			],
			type: "Polygon",
		},
		properties: { code },
		type: "Feature",
	};
};

const ZONE_BASE_URL =
	"https://static.data.gouv.fr/resources/zonage-des-plan-dexposition-au-bruit-peb";

const RESPONSES = new Map<string, unknown>([
	[
		"https://geo.api.gouv.fr/communes?codeDepartement=47&fields=code&format=geojson&geometry=contour",
		{
			features: [
				// Contains the airport: inside A, B and C.
				toCommune("47001", 0.5906, 44.1747, 0.02),
				// Overlaps the B and C zones only (not the 500 m wide zone A).
				toCommune("47002", 0.5906 + 0.0158, 44.1747, 0.003),
			],
			type: "FeatureCollection",
		},
	],
	[`${ZONE_BASE_URL}/20200602-202306/c-dgac-peb-metro-zb.geojson`, toZoneFile("B", 1000)],
	[`${ZONE_BASE_URL}/20200602-202316/c-dgac-peb-metro-zd.geojson`, toZoneFile("D", 3000)],
	[`${ZONE_BASE_URL}/20200602-202327/c-dgac-peb-metro-zc.geojson`, toZoneFile("C", 2000)],
	[`${ZONE_BASE_URL}/20200602-202334/c-dgac-peb-metro-za.geojson`, toZoneFile("A", 250)],
]);

describe("dgacPebAircraftNoise with stubbed files", () => {
	test("should flag communes under the strongest intersecting zone only", async () => {
		const getJson = vi.fn<GetJson>().mockImplementation(async (url) => {
			return new Promise((resolve) => {
				resolve(RESPONSES.get(url));
			});
		});

		const result = await new DgacPebAircraftNoiseAdapter(getJson).findByCityCodes([
			"47001",
			"47002",
		]);

		expect(result.get("47001")).toMatchObject({
			airports: ["AGEN LA GARENNE"],
			year: 2020,
			zone: "A",
		});

		expect(result.get("47002")?.zone).toBe("C");
		expect(result.size).toBe(2);
	});
});
