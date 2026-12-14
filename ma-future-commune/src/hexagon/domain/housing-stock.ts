import { toPercentage } from "./to-percentage";

/** Dwellings counted by the census. */
export class HousingStock {
	public readonly dwellings: number;

	public readonly houses: number | undefined;

	public readonly mainResidences: number | undefined;

	public readonly ownerOccupied: number | undefined;

	public readonly secondaryResidences: number | undefined;

	/** Occupied, unfurnished social-rental homes, as reported by census residents. */
	public readonly socialRented: number | undefined;

	public readonly vacantDwellings: number | undefined;

	public readonly year: number;

	public constructor(
		properties: Pick<
			HousingStock,
			| "dwellings"
			| "houses"
			| "mainResidences"
			| "ownerOccupied"
			| "secondaryResidences"
			| "socialRented"
			| "vacantDwellings"
			| "year"
		>,
	) {
		this.dwellings = properties.dwellings;
		this.houses = properties.houses;
		this.mainResidences = properties.mainResidences;
		this.ownerOccupied = properties.ownerOccupied;
		this.secondaryResidences = properties.secondaryResidences;
		this.socialRented = properties.socialRented;
		this.vacantDwellings = properties.vacantDwellings;
		this.year = properties.year;
	}

	private static toShare(part: number | undefined, total: number | undefined) {
		return part === undefined || total === undefined ? undefined : toPercentage(part, total);
	}

	/**
	 * @returns Shares in percent; owner-occupation is relative to main residences, others to
	 *   dwellings.
	 */
	public getHousingShares() {
		return {
			houseShare: HousingStock.toShare(this.houses, this.dwellings),
			ownerOccupiedShare: HousingStock.toShare(this.ownerOccupied, this.mainResidences),
			secondaryResidenceShare: HousingStock.toShare(this.secondaryResidences, this.dwellings),
			socialRentalShare: HousingStock.toShare(this.socialRented, this.mainResidences),
			vacancyShare: HousingStock.toShare(this.vacantDwellings, this.dwellings),
		};
	}
}
