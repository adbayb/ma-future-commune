/** Official threshold under which a commune is a medical desert: fewer than 2.5 consultations. */
const MEDICAL_DESERT_THRESHOLD = 2.5;

export type MedicalAccess = {
	/**
	 * Potential localised accessibility (APL) to general practitioners: yearly consultations,
	 * visits and teleconsultations reachable per standardised inhabitant (age-adjusted need),
	 * accounting for the practitioners' activity and the demand of neighbouring communes.
	 */
	readonly apl: number;
	/**
	 * Same indicator restricted to the offer of general practitioners aged 65 or less (retirements
	 * excluded).
	 */
	readonly aplUnder65: number;
	/** Vintage (millésime) of the indicator. */
	readonly year: number;
};

/**
 * @param access - The medical access of a commune.
 * @returns Whether the commune is a medical desert, i.e. its APL is below the official threshold of
 *   2.5 consultations per year and per standardised inhabitant (DREES/Ministry of Health).
 */
export const isMedicalDesert = (access: MedicalAccess) => {
	return access.apl < MEDICAL_DESERT_THRESHOLD;
};
