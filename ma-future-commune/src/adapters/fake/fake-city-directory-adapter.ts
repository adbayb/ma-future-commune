import type { City, CityDirectoryPort } from "../../hexagon";
import { SAMPLE_CITIES } from "./samples";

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
