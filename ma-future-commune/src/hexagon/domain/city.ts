type Territory = {
	readonly name: string;
	readonly code: string;
};

/** A French commune, identified by its INSEE code (code officiel géographique). */
export class City {
	public readonly areaKm2: number | undefined;

	/** Geographic center of the commune (WGS 84), used to open maps on it. */
	public readonly center: undefined | { readonly latitude: number; readonly longitude: number };

	public readonly code: string;

	public readonly department: Territory;

	public readonly intercommunality: Territory | undefined;

	public readonly name: string;

	public readonly population: number;

	public readonly postalCodes: readonly string[];

	public readonly region: Territory | undefined;

	public constructor(
		properties: Pick<
			City,
			| "areaKm2"
			| "center"
			| "code"
			| "department"
			| "intercommunality"
			| "name"
			| "population"
			| "postalCodes"
			| "region"
		>,
	) {
		this.areaKm2 = properties.areaKm2;
		this.center = properties.center;
		this.code = properties.code;
		this.department = properties.department;
		this.intercommunality = properties.intercommunality;
		this.name = properties.name;
		this.population = properties.population;
		this.postalCodes = properties.postalCodes;
		this.region = properties.region;
	}

	/**
	 * @param left - The first commune.
	 * @param right - The second commune.
	 * @returns The French alphabetical order of their names, usable to sort communes.
	 */
	public static compareByName(left: Pick<City, "name">, right: Pick<City, "name">) {
		return left.name.localeCompare(right.name, "fr");
	}

	private static toKebabCase(value: string) {
		return value
			.toLowerCase()
			.replaceAll("œ", "oe")
			.replaceAll("æ", "ae")
			.normalize("NFD")
			.replaceAll(/[̀-ͯ]/gu, "")
			.replaceAll(/[^a-z0-9]+/gu, "-")
			.replaceAll(/^-|-$/gu, "");
	}

	/** @returns The inhabitants per km², or `undefined` when the area is unknown. */
	public getPopulationDensity() {
		if (this.areaKm2 === undefined || this.areaKm2 <= 0) {
			return undefined;
		}

		return Math.round(this.population / this.areaKm2);
	}

	/**
	 * The INSEE code suffix keeps slugs unique across homonym communes (e.g. two Saint-Denis).
	 *
	 * @returns The URL-safe slug, e.g. `nantes-44109`.
	 */
	public getSlug() {
		return `${City.toKebabCase(this.name)}-${this.code.toLowerCase()}`;
	}

	/**
	 * Identity of a commune, enough to list it and link to its page.
	 *
	 * @returns Its name, codes, department, population, and slug.
	 */
	public summarize() {
		return {
			name: this.name,
			code: this.code,
			department: this.department,
			population: this.population,
			postalCodes: this.postalCodes,
			slug: this.getSlug(),
		};
	}
}
