type ClayShrinkSwellExposure = "high" | "low" | "medium" | "none";

type NaturalDisasterEvent = {
	readonly date: string;
	readonly hazard: string;
};

export class NaturalRisks {
	/** Exposure of the commune to clay shrinkage and swelling (retrait-gonflement des argiles). */
	public readonly clayShrinkSwellExposure: ClayShrinkSwellExposure | undefined;

	/** Labels of the natural and technological hazards the commune is exposed to. */
	public readonly hazards: readonly string[];

	/** Number of natural disaster orders (arrêtés CatNat) published for the commune. */
	public readonly naturalDisasterCount: number | undefined;

	/** Recorded events associated with the CatNat orders, when the complete list is available. */
	public readonly naturalDisasterEvents: readonly NaturalDisasterEvent[] | undefined;

	/** Radon potential class, from 1 (low) to 3 (significant). */
	public readonly radonPotential: number | undefined;

	/** Regulatory seismic zone, from 1 (very low) to 5 (strong). */
	public readonly seismicZone: number | undefined;

	public constructor(
		properties: Pick<
			NaturalRisks,
			| "clayShrinkSwellExposure"
			| "hazards"
			| "naturalDisasterCount"
			| "naturalDisasterEvents"
			| "radonPotential"
			| "seismicZone"
		>,
	) {
		this.clayShrinkSwellExposure = properties.clayShrinkSwellExposure;
		this.hazards = properties.hazards;
		this.naturalDisasterCount = properties.naturalDisasterCount;
		this.naturalDisasterEvents = properties.naturalDisasterEvents;
		this.radonPotential = properties.radonPotential;
		this.seismicZone = properties.seismicZone;
	}
}
