import { describe, expect, test } from "vitest";
import { City } from "../../hexagon/domain/city";
import { GeoApiGouvCityDirectoryAdapter } from "./geo-api-gouv-city-directory-adapter";

describe("geoApiGouvCityDirectory with a stubbed API", () => {
	test("should map communes of all sizes and fetch them once", async () => {
		let callCount = 0;

		const communes = [
			{
				centre: { coordinates: [-1.5534, 47.2173], type: "Point" },
				code: "44109",
				codesPostaux: ["44000", "44100"],
				departement: { code: "44", nom: "Loire-Atlantique" },
				epci: { code: "244400404", nom: "Nantes Métropole" },
				nom: "Nantes",
				population: 323_000,
				region: { code: "52", nom: "Pays de la Loire" },
				surface: 6519,
			},
			{
				code: "44001",
				departement: { code: "44", nom: "Loire-Atlantique" },
				nom: "Abbaretz",
				population: 2000,
			},
			{
				code: "78003",
				departement: { code: "78", nom: "Yvelines" },
				nom: "Ablis",
				population: 3500,
				region: { code: "11", nom: "Île-de-France" },
			},
			{ code: "97501", nom: "Saint-Pierre" },
			// Overseas collectivities are left out even when fully described.
			...["97501", "97701", "97801", "98611", "98714", "98818"].map((code) => {
				return {
					code,
					departement: { code: code.slice(0, 3), nom: "Collectivité" },
					nom: "Collectivité",
					population: 1000,
				};
			}),
			{
				code: "97411",
				departement: { code: "974", nom: "La Réunion" },
				nom: "Saint-Denis",
				population: 150_000,
			},
		];

		const getJson = async () => {
			callCount += 1;
			await Promise.resolve();

			return communes;
		};

		const directory = new GeoApiGouvCityDirectoryAdapter({ getJson });

		await directory.findAll();

		await expect(directory.findAll()).resolves.toStrictEqual([
			new City({
				name: "Nantes",
				areaKm2: 65.19,
				center: { latitude: 47.2173, longitude: -1.5534 },
				code: "44109",
				department: { name: "Loire-Atlantique", code: "44" },
				intercommunality: { name: "Nantes Métropole", code: "244400404" },
				population: 323_000,
				postalCodes: ["44000", "44100"],
				region: { name: "Pays de la Loire", code: "52" },
			}),
			new City({
				name: "Abbaretz",
				areaKm2: undefined,
				center: undefined,
				code: "44001",
				department: { name: "Loire-Atlantique", code: "44" },
				intercommunality: undefined,
				population: 2000,
				postalCodes: [],
				region: undefined,
			}),
			new City({
				name: "Ablis",
				areaKm2: undefined,
				center: undefined,
				code: "78003",
				department: { name: "Yvelines", code: "78" },
				intercommunality: undefined,
				population: 3500,
				postalCodes: [],
				region: { name: "Île-de-France", code: "11" },
			}),
			new City({
				name: "Saint-Denis",
				areaKm2: undefined,
				center: undefined,
				code: "97411",
				department: { name: "La Réunion", code: "974" },
				intercommunality: undefined,
				population: 150_000,
				postalCodes: [],
				region: undefined,
			}),
		]);

		expect(callCount).toBe(1);
	});
});
