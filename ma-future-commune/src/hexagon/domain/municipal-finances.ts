/**
 * Accounts of a commune's main budget for a fiscal year (DGFiP "comptes individuels des communes").
 * Amounts are in euros per resident, so communes of any size are comparable.
 */
export class MunicipalFinances {
	/**
	 * Annuity (annuité de la dette): interest plus capital repaid during the year, in € per
	 * resident.
	 */
	public readonly annuityPerResident: number;

	/** Debt outstanding on 31 December (encours de dette), in € per resident. */
	public readonly debtPerResident: number;

	/**
	 * Gross savings (capacité d'autofinancement brute, CAF), in € per resident; negative when
	 * operating expense exceeds income.
	 */
	public readonly grossSavingsPerResident: number;

	/** Equipment spending (dépenses d'équipement), in € per resident. */
	public readonly investmentPerResident: number;

	/** Operating expense (charges de fonctionnement), in € per resident. */
	public readonly operatingExpensePerResident: number;

	/** Operating income (produits de fonctionnement), in € per resident. */
	public readonly operatingIncomePerResident: number;

	/** Population used by the DGFiP to compute the per-resident amounts. */
	public readonly population: number;

	/** Fiscal year of the accounts. */
	public readonly year: number;

	public constructor(
		properties: Pick<
			MunicipalFinances,
			| "annuityPerResident"
			| "debtPerResident"
			| "grossSavingsPerResident"
			| "investmentPerResident"
			| "operatingExpensePerResident"
			| "operatingIncomePerResident"
			| "population"
			| "year"
		>,
	) {
		this.annuityPerResident = properties.annuityPerResident;
		this.debtPerResident = properties.debtPerResident;
		this.grossSavingsPerResident = properties.grossSavingsPerResident;
		this.investmentPerResident = properties.investmentPerResident;
		this.operatingExpensePerResident = properties.operatingExpensePerResident;
		this.operatingIncomePerResident = properties.operatingIncomePerResident;
		this.population = properties.population;
		this.year = properties.year;
	}

	/**
	 * Debt repayment capacity: years the commune would need to repay its debt with its gross
	 * savings. Below 8 years is usually considered healthy, above 12 critical.
	 *
	 * @returns The number of years (one decimal), 0 without debt, or `undefined` when the debt
	 *   cannot be repaid from non-positive gross savings.
	 */
	public getDebtRepaymentYears() {
		const { debtPerResident, grossSavingsPerResident } = this;

		if (debtPerResident <= 0) {
			return 0;
		}

		if (grossSavingsPerResident <= 0) {
			return undefined;
		}

		return Math.round((debtPerResident / grossSavingsPerResident) * 10) / 10;
	}
}
