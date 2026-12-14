import { City } from "../domain/city";
import type { CityDirectoryPort } from "../ports/driven/city-directory-port";
import type { ListCitiesPort } from "../ports/driver/list-cities-port";

export class ListCities implements ListCitiesPort {
	private readonly cityDirectory: CityDirectoryPort;

	public constructor(cityDirectory: CityDirectoryPort) {
		this.cityDirectory = cityDirectory;
	}

	public async listCities(): ReturnType<ListCitiesPort["listCities"]> {
		const cities = await this.cityDirectory.findAll();

		return cities
			.toSorted((left, right) => {
				return City.compareByName(left, right);
			})
			.map((city) => {
				return city.summarize();
			});
	}
}
