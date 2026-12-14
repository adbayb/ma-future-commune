/** Open schools located in the commune, public and private. */
export class SchoolOffer {
	public readonly highSchools: number;

	public readonly middleSchools: number;

	public readonly primarySchools: number;

	public constructor(
		properties: Pick<SchoolOffer, "highSchools" | "middleSchools" | "primarySchools">,
	) {
		this.highSchools = properties.highSchools;
		this.middleSchools = properties.middleSchools;
		this.primarySchools = properties.primarySchools;
	}
}
