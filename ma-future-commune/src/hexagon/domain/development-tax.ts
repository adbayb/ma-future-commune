/*
 * Legal flat values per square meter of floor area for 2025 (article L331-11 of the urban
 * planning code), and the 50% allowance on the first 100 m² of a main residence.
 */
const FLAT_VALUE_PER_SQUARE_METER = { default: 914, ileDeFrance: 1036 } as const;
const ALLOWANCE_AREA = 100;
const ALLOWANCE_RATE = 0.5;

/** Taxe d'aménagement voted by the commune, paid once when a building permit is granted. */
export class DevelopmentTax {
	/** Floor area, in square meters, of the reference main residence used for estimates. */
	public static readonly REFERENCE_FLOOR_AREA = 100;

	/** Communal rate applied on the whole territory, in percent. */
	public readonly baseRate: number | undefined;

	/** Highest rate voted for specific sectors (taux majoré), in percent. */
	public readonly maxSectorRate: number | undefined;

	/** Year the deliberation took effect. */
	public readonly year: number;

	public constructor(properties: Pick<DevelopmentTax, "baseRate" | "maxSectorRate" | "year">) {
		this.baseRate = properties.baseRate;
		this.maxSectorRate = properties.maxSectorRate;
		this.year = properties.year;
	}

	/**
	 * Communal part of the taxe d'aménagement for a main residence at the communal base rate; the
	 * departmental and regional parts come on top.
	 *
	 * @param input - The floor area and the region of the commune.
	 * @param input.floorArea - The taxable floor area, in square meters.
	 * @param input.isIleDeFrance - Whether the higher Île-de-France flat value applies.
	 * @returns The amount in euros, or `undefined` without base rate.
	 */
	public estimateAmount(input: { floorArea: number; isIleDeFrance: boolean }) {
		if (this.baseRate === undefined) {
			return undefined;
		}

		const flatValue = input.isIleDeFrance
			? FLAT_VALUE_PER_SQUARE_METER.ileDeFrance
			: FLAT_VALUE_PER_SQUARE_METER.default;

		const allowedArea = Math.min(input.floorArea, ALLOWANCE_AREA);

		const taxableValue =
			(allowedArea * (1 - ALLOWANCE_RATE) + (input.floorArea - allowedArea)) * flatValue;

		return Math.round((taxableValue * this.baseRate) / 100);
	}
}
