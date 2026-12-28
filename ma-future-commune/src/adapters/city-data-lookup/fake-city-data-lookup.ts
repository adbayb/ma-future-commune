import type { CityDataLookupPort } from "../../hexagon";

/** In-memory lookup over a record keyed by INSEE code: backs every per-commune dataset port. */
export class FakeCityDataLookupAdapter<Data> implements CityDataLookupPort<Data> {
	private readonly dataByCode: Readonly<Record<string, Data>>;

	public constructor(dataByCode: Readonly<Record<string, Data>>) {
		this.dataByCode = dataByCode;
	}

	public async findByCityCodes(cityCodes: readonly string[]) {
		// Resolves asynchronously like a real I/O port, so callers cannot depend on synchronous results.
		await Promise.resolve();

		const result = new Map<string, Data>();

		for (const cityCode of cityCodes) {
			const data = this.dataByCode[cityCode];

			if (data !== undefined) {
				result.set(cityCode, data);
			}
		}

		return result;
	}
}
