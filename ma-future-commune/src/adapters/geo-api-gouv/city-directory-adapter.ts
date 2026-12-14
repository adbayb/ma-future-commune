import type { CityDirectoryPort } from "../../hexagon";
import { City } from "../../hexagon";
import type { GetJson } from "../http";
import { toArray, toNumber, toRecord, toText } from "../http";

type Territory = City["department"];

const COMMUNES_URL =
	"https://geo.api.gouv.fr/communes?fields=nom,code,codesPostaux,centre,population,surface,departement,region,epci&format=json";

const HECTARES_PER_KM2 = 100;
/*
 * Overseas collectivities (Saint-Pierre-et-Miquelon, Saint-Barthélemy, Saint-Martin, Wallis-et-Futuna,
 * Polynésie française, Nouvelle-Calédonie, Clipperton) are not part of the official count of communes
 * (departments only) and none of the data sources cover them.
 */
const OVERSEAS_COLLECTIVITY_CODE_PREFIXES = ["975", "977", "978", "986", "987", "988", "989"];

type GeoApiGouvCityDirectoryOptions = {
	getJson: GetJson;
};

/**
 * Communes of France's departments from the API Découpage administratif (geo.api.gouv.fr), fetched
 * once per build.
 */
export class GeoApiGouvCityDirectoryAdapter implements CityDirectoryPort {
	private cities: Promise<readonly City[]> | undefined;

	private readonly options: GeoApiGouvCityDirectoryOptions;

	public constructor(options: GeoApiGouvCityDirectoryOptions) {
		this.options = options;
	}

	// GeoJSON point: `[longitude, latitude]`.
	private static toCenter(value: unknown): City["center"] {
		const [longitude, latitude] = toArray(toRecord(value).coordinates);

		return typeof longitude === "number" && typeof latitude === "number"
			? { latitude, longitude }
			: undefined;
	}

	private static toCity(commune: Record<string, unknown>): City | undefined {
		const code = toText(commune.code);
		const name = toText(commune.nom);
		const population = toNumber(commune.population);
		const department = GeoApiGouvCityDirectoryAdapter.toTerritory(commune.departement);
		const surface = toNumber(commune.surface);

		if (
			code === undefined ||
			OVERSEAS_COLLECTIVITY_CODE_PREFIXES.some((prefix) => {
				return code.startsWith(prefix);
			}) ||
			name === undefined ||
			population === undefined ||
			department === undefined
		) {
			return undefined;
		}

		return new City({
			name,
			areaKm2: surface === undefined ? undefined : surface / HECTARES_PER_KM2,
			center: GeoApiGouvCityDirectoryAdapter.toCenter(commune.centre),
			code,
			department,
			intercommunality: GeoApiGouvCityDirectoryAdapter.toTerritory(commune.epci),
			population,
			postalCodes: toArray(commune.codesPostaux).filter((postalCode) => {
				return typeof postalCode === "string";
			}),
			region: GeoApiGouvCityDirectoryAdapter.toTerritory(commune.region),
		});
	}

	private static toTerritory(value: unknown): Territory | undefined {
		const territory = toRecord(value);
		const code = toText(territory.code);
		const name = toText(territory.nom);

		return code === undefined || name === undefined ? undefined : { name, code };
	}

	public async findAll() {
		this.cities ??= this.fetchCities();

		return this.cities;
	}

	private async fetchCities() {
		const { getJson } = this.options;
		const communes = toArray(await getJson(COMMUNES_URL));

		return communes.flatMap((commune) => {
			const city = GeoApiGouvCityDirectoryAdapter.toCity(toRecord(commune));

			return city === undefined ? [] : [city];
		});
	}
}
