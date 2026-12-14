/** Official threshold under which a commune is a medical desert: fewer than 2.5 consultations. */
const MEDICAL_DESERT_THRESHOLD = 2.5;

export class MedicalAccess {
	/**
	 * Potential localised accessibility (APL) to general practitioners: yearly consultations,
	 * visits and teleconsultations reachable per standardised inhabitant (age-adjusted need),
	 * accounting for the practitioners' activity and the demand of neighbouring communes.
	 */
	public readonly apl: number;

	/**
	 * Same indicator restricted to the offer of general practitioners aged 65 or less (retirements
	 * excluded).
	 */
	public readonly aplUnder65: number;

	/** Vintage (millésime) of the indicator. */
	public readonly year: number;

	public constructor(properties: Pick<MedicalAccess, "apl" | "aplUnder65" | "year">) {
		this.apl = properties.apl;
		this.aplUnder65 = properties.aplUnder65;
		this.year = properties.year;
	}

	/**
	 * @returns Whether the commune is a medical desert, i.e. its APL is below the official
	 *   threshold of 2.5 consultations per year and per standardised inhabitant (DREES/Ministry of
	 *   Health).
	 */
	public isDesert() {
		return this.apl < MEDICAL_DESERT_THRESHOLD;
	}
}
