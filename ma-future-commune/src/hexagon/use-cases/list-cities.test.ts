import { describe, expect, test } from "vitest";
import { FakeCityDirectoryAdapter } from "../../adapters/geo-api-gouv/fake-city-directory-adapter";
import { City } from "../domain/city";
import { ListCities } from "./list-cities";

describe("listCities with a fake directory", () => {
	test("should list communes by name with unique slugs", async () => {
		const homonym = new City({
			name: "Nantes",
			areaKm2: 1.1,
			center: undefined,
			code: "85191",
			department: { name: "Vendée", code: "85" },
			intercommunality: undefined,
			population: 100,
			postalCodes: ["85000"],
			region: { name: "Pays de la Loire", code: "52" },
		});

		const allCities = await new FakeCityDirectoryAdapter().findAll();

		const samples = allCities.filter((city) => {
			return ["44109", "56260", "74010"].includes(city.code);
		});

		const cities = await new ListCities(
			new FakeCityDirectoryAdapter([...samples, homonym]),
		).listCities();

		expect(
			cities.map((city) => {
				return city.slug;
			}),
		).toStrictEqual(["annecy-74010", "nantes-44109", "nantes-85191", "vannes-56260"]);
	});
});
