import { City } from "../../hexagon";
import type { CityDirectoryPort } from "../../hexagon";

const DEMO_COMPARISON_CITIES = [
	{
		name: "Versailles",
		area: 26.2,
		code: "78646",
		population: 85_000,
		postalCode: "78000",
	},
	{
		name: "Poissy",
		area: 13.3,
		code: "78498",
		population: 38_000,
		postalCode: "78300",
	},
	{
		name: "Rambouillet",
		area: 35.2,
		code: "78517",
		population: 27_000,
		postalCode: "78120",
	},
	{
		name: "Sartrouville",
		area: 8.5,
		code: "78586",
		population: 52_000,
		postalCode: "78500",
	},
	{
		name: "Saint-Germain-en-Laye",
		area: 48.3,
		code: "78551",
		population: 45_000,
		postalCode: "78100",
	},
	{
		name: "Montigny-le-Bretonneux",
		area: 11.5,
		code: "78423",
		population: 33_000,
		postalCode: "78180",
	},
	{
		name: "Mantes-la-Jolie",
		area: 9.4,
		code: "78361",
		population: 45_000,
		postalCode: "78200",
	},
] as const;

const SAMPLE_CITIES: readonly City[] = [
	new City({
		name: "Nantes",
		areaKm2: 65.2,
		center: { latitude: 47.2173, longitude: -1.5534 },
		code: "44109",
		department: { name: "Loire-Atlantique", code: "44" },
		intercommunality: { name: "Nantes Métropole", code: "244400404" },
		population: 323_000,
		postalCodes: ["44000", "44100", "44200", "44300"],
		region: { name: "Pays de la Loire", code: "52" },
	}),
	new City({
		name: "Annecy",
		areaKm2: 66.9,
		center: { latitude: 45.8992, longitude: 6.1294 },
		code: "74010",
		department: { name: "Haute-Savoie", code: "74" },
		intercommunality: { name: "CA du Grand Annecy", code: "200066793" },
		population: 131_000,
		postalCodes: ["74000", "74370", "74600", "74940", "74960"],
		region: { name: "Auvergne-Rhône-Alpes", code: "84" },
	}),
	new City({
		name: "Vannes",
		areaKm2: 32.3,
		center: { latitude: 47.6559, longitude: -2.7603 },
		code: "56260",
		department: { name: "Morbihan", code: "56" },
		intercommunality: { name: "Golfe du Morbihan - Vannes Agglomération", code: "200067932" },
		population: 55_000,
		postalCodes: ["56000"],
		region: { name: "Bretagne", code: "53" },
	}),
	...DEMO_COMPARISON_CITIES.map((city) => {
		return new City({
			name: city.name,
			areaKm2: city.area,
			center: undefined,
			code: city.code,
			department: { name: "Yvelines", code: "78" },
			intercommunality:
				city.code === "78646"
					? { name: "Versailles Grand Parc", code: "200033181" }
					: undefined,
			population: city.population,
			postalCodes: [city.postalCode],
			region: { name: "Île-de-France", code: "11" },
		});
	}),
];

/** Demo data of the city directory, served in place of the real provider. */
export class FakeCityDirectoryAdapter implements CityDirectoryPort {
	private readonly cities: readonly City[];

	public constructor(cities: readonly City[] = SAMPLE_CITIES) {
		this.cities = cities;
	}

	public async findAll() {
		// Resolves asynchronously like a real I/O port, so callers cannot depend on synchronous results.
		await Promise.resolve();

		return this.cities;
	}
}
