/** Both property taxes are levied on half of the cadastral rental value (article 1388 du CGI). */
const TAXABLE_BASE_RATIO = 0.5;

/**
 * Voted local tax rates (in percent) for a fiscal year. Global rates combine every local authority
 * (commune, intercommunality, syndicates, special taxes), as billed to the owner.
 */
export class LocalTaxRates {
	/**
	 * Indicative annual cadastral rental value (valeur locative cadastrale) of a recent ~100 m²
	 * house, used to turn rates into an order of magnitude a home seeker can relate to.
	 */
	public static readonly REFERENCE_RENTAL_VALUE = 5000;

	/** Taxe foncière sur les propriétés bâties (TFPB), global rate. */
	public readonly developedLand: number | undefined;

	/** Commune's own TFPB rate, the one often quoted alone. */
	public readonly developedLandCity: number | undefined;

	/** Intercommunality's (EPCI) TFPB rate. */
	public readonly developedLandIntercommunality: number | undefined;

	/** Taxe d'habitation, only due on secondary homes since 2023. */
	public readonly secondaryHousing: number | undefined;

	/** Taxe foncière sur les propriétés non bâties (TFPNB). */
	public readonly undevelopedLand: number | undefined;

	/** Taxe d'enlèvement des ordures ménagères (TEOM), billed with the property tax. */
	public readonly wasteCollection: number | undefined;

	public readonly year: number;

	public constructor(
		properties: Pick<
			LocalTaxRates,
			| "developedLand"
			| "developedLandCity"
			| "developedLandIntercommunality"
			| "secondaryHousing"
			| "undevelopedLand"
			| "wasteCollection"
			| "year"
		>,
	) {
		this.developedLand = properties.developedLand;
		this.developedLandCity = properties.developedLandCity;
		this.developedLandIntercommunality = properties.developedLandIntercommunality;
		this.secondaryHousing = properties.secondaryHousing;
		this.undevelopedLand = properties.undevelopedLand;
		this.wasteCollection = properties.wasteCollection;
		this.year = properties.year;
	}

	public estimatePropertyTaxBill(rentalValue: number) {
		const taxableBase = rentalValue * TAXABLE_BASE_RATIO;

		const applyRate = (rate: number | undefined) => {
			return rate === undefined ? undefined : Math.round((taxableBase * rate) / 100);
		};

		return {
			propertyTax: applyRate(this.developedLand),
			wasteCollectionTax: applyRate(this.wasteCollection),
		};
	}

	/**
	 * Splits the global TFPB rate by local authority; the remainder covers syndicates and special
	 * taxes.
	 *
	 * @returns The rates per authority, or `undefined` when the global or commune rate is unknown.
	 */
	public getDevelopedLandBreakdown() {
		const { developedLand, developedLandCity, developedLandIntercommunality = 0 } = this;

		if (developedLand === undefined || developedLandCity === undefined) {
			return undefined;
		}

		return {
			city: developedLandCity,
			intercommunality: developedLandIntercommunality,
			// Rounded to the two decimals of published rates, to absorb floating-point noise.
			others: Math.max(
				0,
				Math.round(
					(developedLand - developedLandCity - developedLandIntercommunality) * 100,
				) / 100,
			),
		};
	}
}
