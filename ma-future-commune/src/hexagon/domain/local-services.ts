type FacilityKind =
	| "bakery"
	| "childcare"
	| "dentist"
	| "gendarmerie"
	| "generalPractitioner"
	| "hospital"
	| "pharmacy"
	| "police"
	| "postOffice"
	| "supermarket"
	| "swimmingPool"
	| "trainStation";

/** Facilities of the everyday life of a household, from the permanent facilities database (BPE). */
export class LocalServices {
	public readonly facilityCounts: Readonly<Record<FacilityKind, number>>;

	public readonly year: number;

	public constructor(properties: Pick<LocalServices, "facilityCounts" | "year">) {
		this.facilityCounts = properties.facilityCounts;
		this.year = properties.year;
	}
}
