import { describe, expect, test } from "vitest";
import type { MunicipalFinances } from "./municipal-finances";
import { getDebtRepaymentYears } from "./municipal-finances";

const finances = (overrides: Partial<MunicipalFinances>): MunicipalFinances => {
	return {
		annuityPerResident: 100,
		debtPerResident: 1000,
		grossSavingsPerResident: 200,
		investmentPerResident: 300,
		operatingExpensePerResident: 900,
		operatingIncomePerResident: 1100,
		population: 5000,
		year: 2025,
		...overrides,
	};
};

describe(getDebtRepaymentYears, () => {
	test("should divide the debt by the gross savings", () => {
		expect(getDebtRepaymentYears(finances({}))).toBe(5);
		expect(getDebtRepaymentYears(finances({ debtPerResident: 1234 }))).toBe(6.2);
	});

	test("should return 0 without debt", () => {
		expect(
			getDebtRepaymentYears(finances({ debtPerResident: 0, grossSavingsPerResident: -5 })),
		).toBe(0);
	});

	test("should be unknown when gross savings are not positive", () => {
		expect(getDebtRepaymentYears(finances({ grossSavingsPerResident: 0 }))).toBeUndefined();
		expect(getDebtRepaymentYears(finances({ grossSavingsPerResident: -10 }))).toBeUndefined();
	});
});
