import { Percentage } from "./percentage";

export class LandCover {
	/** Hectares of agricultural areas (arable land, permanent crops, pastures). */
	public readonly agriculturalHectares: number;

	/**
	 * Hectares of artificialised areas (urban fabric, industrial and transport sites, mines, green
	 * urban areas).
	 */
	public readonly artificialisedHectares: number;

	/**
	 * Natural, agricultural and forest areas turned into built or artificialised areas over the
	 * consumption period, when published.
	 */
	public readonly consumption?: {
		/** First calendar year of the consumption period. */
		readonly firstYear: number;
		/** Hectares consumed over the whole period. */
		readonly hectares: number;
		/** Last calendar year of the consumption period. */
		readonly lastYear: number;
	};

	/** Hectares of forests, scrub, open spaces and wetlands. */
	public readonly naturalHectares: number;

	/** Hectares of surface water (watercourses, water bodies). */
	public readonly waterHectares: number;

	/** Year of the land cover survey (Corine Land Cover vintage). */
	public readonly year: number;

	public constructor(
		properties: Pick<
			LandCover,
			| "agriculturalHectares"
			| "artificialisedHectares"
			| "consumption"
			| "naturalHectares"
			| "waterHectares"
			| "year"
		>,
	) {
		this.agriculturalHectares = properties.agriculturalHectares;
		this.artificialisedHectares = properties.artificialisedHectares;

		if (properties.consumption !== undefined) {
			this.consumption = properties.consumption;
		}

		this.naturalHectares = properties.naturalHectares;
		this.waterHectares = properties.waterHectares;
		this.year = properties.year;
	}

	/**
	 * @returns The percentage of the territory consumed over the consumption period, or `undefined`
	 *   when it is unknown.
	 */
	public getConsumedShare() {
		if (this.consumption === undefined) {
			return undefined;
		}

		return Percentage.of(this.consumption.hectares, this.getTotalHectares());
	}

	/** @returns The percentage of the territory by land use, or `undefined` for an empty territory. */
	public getLandUseShares() {
		const total = this.getTotalHectares();
		const artificialised = Percentage.of(this.artificialisedHectares, total);

		if (artificialised === undefined) {
			return undefined;
		}

		return {
			agricultural: Percentage.of(this.agriculturalHectares, total) ?? 0,
			artificialised,
			natural: Percentage.of(this.naturalHectares, total) ?? 0,
			water: Percentage.of(this.waterHectares, total) ?? 0,
		};
	}

	private getTotalHectares() {
		return (
			this.agriculturalHectares +
			this.artificialisedHectares +
			this.naturalHectares +
			this.waterHectares
		);
	}
}
