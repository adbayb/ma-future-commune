import { describe, expect, test, vi } from "vitest";
import { Climate } from "../../hexagon/domain/climate";
import type { GetJson, GetText } from "../http";
import { MeteoFranceClimateAdapter } from "./meteo-france-climate-adapter";

/*
 * Trimmed from the real sheets FICHECLIM_75114001.data (1991-2020, with sunshine) and
 * FICHECLIM_01014002.data (shorter period, no sunshine).
 */
const PARIS_SHEET = `FICHE CLIMATOLOGIQUE;
;
PARIS-MONTSOURIS (75)      Indicatif : 75114001, alt : 75m, lat : 48°49'18"N, lon : 2°20'16"E;

Température moyenne (Moyenne en °C);
            ;       5.4;         6;       9.2;      12.2;      15.6;      18.8;      20.9;      20.8;      17.2;      13.2;       8.7;       5.9;      12.8;

Nombre moyen de jours avec;
Tx >=  30°C ;         .;         .;         .;         .;       0.4;       2.5;       5.5;       5.0;       0.6;         .;         .;         .;      14.0;
Tx <=   0°C ;       1.1;       0.7;       0.0;         .;         .;         .;         .;         .;         .;         .;       0.1;       0.6;       2.6;
Tn <=   0°C ;       7.0;       5.3;       1.4;       0.1;         .;         .;         .;         .;         .;       0.1;       1.6;       5.4;      20.8;

Précipitations : Hauteur moyenne mensuelle (mm);
            ;      47.6;      41.8;      45.2;      45.8;        69;      51.3;      59.4;        58;      44.7;      55.2;      54.3;        62;     634.3;

Durée d'insolation (Moyenne en heures);
            ;        59;      83.7;     134.9;     177.3;       201;     203.5;     222.4;     215.3;     174.7;     118.6;      69.8;      56.9;    1717.0;
`;

const ARBENT_SHEET = `FICHE CLIMATOLOGIQUE;
;
ARBENT (01)      Indicatif : 01014002, alt : 534m, lat : 46°16'41"N, lon : 5°40'08"E;

Température moyenne (Moyenne en °C);
Statistiques établies sur la période 2004-2020;
            ;       1.6;         2;       5.5;       9.5;      12.9;        17;      18.9;      18.1;        15;      11.4;       5.9;       2.1;        10;

Nombre moyen de jours avec;
Statistiques établies sur la période 2004-2020;
Tx >=  30°C ;         .;         .;         .;         .;       0.5;       3.5;       7.8;       6.0;       1.0;         .;         .;         .;      18.7;
Tn <=   0°C ;      20.9;      19.8;      18.3;       8.7;       1.6;       0.1;         .;         .;       0.6;       4.5;      12.6;      20.0;     107.2;

Précipitations : Hauteur moyenne mensuelle (mm);
Statistiques établies sur la période 2004-2020;
            ;       129;       114;     126.7;     112.8;     138.4;     113.9;     116.5;     123.6;      98.6;     129.8;     133.7;     158.5;    1495.5;

Durée d'insolation (Moyenne en heures);
Données non disponibles;
`;

const feature = (num: string, longitude: number, latitude: number) => {
	return {
		geometry: { coordinates: [longitude, latitude], type: "Point" },
		properties: { num },
		type: "Feature",
	};
};

const createAdapter = () => {
	const getJson = vi.fn<GetJson>(async (url: string) => {
		await Promise.resolve();

		return url.includes("liste_fiches_clim")
			? {
					features: [
						feature("75114001", 2.337833, 48.821667),
						feature("01014002", 5.669, 46.278167),
					],
				}
			: [
					{
						centre: { coordinates: [2.3488, 48.8534], type: "Point" },
						code: "75056",
					},
					{ centre: { coordinates: [5.7, 46.3], type: "Point" }, code: "01001" },
					// Overseas commune far from any station of the fixture.
					{ centre: { coordinates: [55.45, -20.88], type: "Point" }, code: "97411" },
				];
	});

	const getText = vi.fn<GetText>(async (url: string) => {
		await Promise.resolve();

		return url.includes("75114001") ? PARIS_SHEET : ARBENT_SHEET;
	});

	return new MeteoFranceClimateAdapter({ getJson, getText });
};

describe("météo-france climate", () => {
	test("should map each commune to its nearest station and add the nearest sunshine station", async () => {
		const result = await createAdapter().findByCityCodes(["75056", "01001", "97411"]);

		expect(result.get("75056")).toStrictEqual(
			new Climate({
				annualRainfallMm: 634.3,
				frostDaysPerYear: 20.8,
				hotDaysPerYear: 14,
				meanTemperatureCelsius: 12.8,
				period: "1991-2020",
				stationAltitudeM: 75,
				stationDistanceKm: 3.6,
				stationName: "PARIS-MONTSOURIS (75)",
				sunshineHoursPerYear: 1717,
				sunshineStationDistanceKm: 3.6,
			}),
		);
	});

	test("should keep the station period and leave the sunshine to a farther station", async () => {
		const result = await createAdapter().findByCityCodes(["01001"]);
		const climate = result.get("01001");

		expect(climate).toMatchObject({
			annualRainfallMm: 1495.5,
			hotDaysPerYear: 18.7,
			meanTemperatureCelsius: 10,
			period: "2004-2020",
			stationAltitudeM: 534,
		});

		// Paris is about 400 km away: beyond the sunshine reach.
		expect(climate?.sunshineHoursPerYear).toBeUndefined();
	});

	test("should omit communes without a station in reach and communes not requested", async () => {
		const result = await createAdapter().findByCityCodes(["97411"]);

		expect(result.size).toBe(0);
	});
});
