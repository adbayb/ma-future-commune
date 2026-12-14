import { describe, expect, test, vi } from "vitest";
import { Transport } from "../../hexagon/domain/transport";
import { IleDeFranceMobilitesTransportAdapter } from "./ile-de-france-mobilites-transport-adapter";

describe("ileDeFranceMobilitesTransport", () => {
	test("should group rail stops and locate planned stations by commune", async () => {
		const getTransportJson = vi
			.fn()
			.mockResolvedValueOnce([
				{
					id: "IDFM:C1",
					code_insee: "78490",
					mode: "LocalTrain",
					shortname: "N",
					stop_name: "Plaisir - Grignon",
				},
				{
					id: "IDFM:C1",
					code_insee: "78490",
					mode: "LocalTrain",
					shortname: "N",
					stop_name: "Plaisir - Grignon",
				},
				{
					id: "IDFM:C1",
					code_insee: "78490",
					mode: "LocalTrain",
					shortname: "N",
					stop_name: "Plaisir - Les Clayes",
				},
			])
			.mockResolvedValueOnce([
				{
					geo_point_2d: { lat: 48.8, lon: 2 },
					nom_arret: "Gare",
					nom_projet: "Métro 15",
					statut: "Travaux",
				},
			]);

		const getGeoJson = vi.fn().mockResolvedValue([{ code: "78490" }]);

		const result = await new IleDeFranceMobilitesTransportAdapter({
			getGeoJson,
			getTransportJson,
		}).findByCityCodes(["78490", "44109"]);

		expect(result.get("78490")).toStrictEqual(
			new Transport({
				lines: [
					{
						name: "N",
						mode: "LocalTrain",
						stations: ["Plaisir - Grignon", "Plaisir - Les Clayes"],
					},
				],
				planned: [{ name: "Métro 15", station: "Gare", status: "Travaux" }],
				source: "ile-de-france-mobilites",
			}),
		);

		expect(result.has("44109")).toBe(false);
	});

	test("should reject when the planned-station source fails", async () => {
		const getTransportJson = vi
			.fn()
			.mockResolvedValueOnce([])
			.mockRejectedValueOnce(new Error("offline"));

		const getGeoJson = vi.fn();

		await expect(
			new IleDeFranceMobilitesTransportAdapter({
				getGeoJson,
				getTransportJson,
			}).findByCityCodes(["78490"]),
		).rejects.toThrow("[Île-de-France Mobilités (transports)]");
	});
});
