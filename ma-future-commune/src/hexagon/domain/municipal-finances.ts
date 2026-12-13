/**
 * Accounts of a commune's main budget for a fiscal year (DGFiP "comptes individuels des communes").
 * Amounts are in euros per resident, so communes of any size are comparable.
 */
export type MunicipalFinances = {
	/**
	 * Annuity (annuité de la dette): interest plus capital repaid during the year, in € per
	 * resident.
	 */
	readonly annuityPerResident: number;
	/** Debt outstanding on 31 December (encours de dette), in € per resident. */
	readonly debtPerResident: number;
	/**
	 * Gross savings (capacité d'autofinancement brute, CAF), in € per resident; negative when
	 * operating expense exceeds income.
	 */
	readonly grossSavingsPerResident: number;
	/** Equipment spending (dépenses d'équipement), in € per resident. */
	readonly investmentPerResident: number;
	/** Operating expense (charges de fonctionnement), in € per resident. */
	readonly operatingExpensePerResident: number;
	/** Operating income (produits de fonctionnement), in € per resident. */
	readonly operatingIncomePerResident: number;
	/** Population used by the DGFiP to compute the per-resident amounts. */
	readonly population: number;
	/** Fiscal year of the accounts. */
	readonly year: number;
};

/**
 * Debt repayment capacity: years the commune would need to repay its debt with its gross savings.
 * Below 8 years is usually considered healthy, above 12 critical.
 *
 * @param finances - The accounts of a commune.
 * @returns The number of years (one decimal), 0 without debt, or `undefined` when the debt cannot
 *   be repaid from non-positive gross savings.
 */
export const getDebtRepaymentYears = (finances: MunicipalFinances) => {
	const { debtPerResident, grossSavingsPerResident } = finances;

	if (debtPerResident <= 0) {
		return 0;
	}

	if (grossSavingsPerResident <= 0) {
		return undefined;
	}

	return Math.round((debtPerResident / grossSavingsPerResident) * 10) / 10;
};
