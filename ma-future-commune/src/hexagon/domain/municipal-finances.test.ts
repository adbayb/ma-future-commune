import { describe, expect, test } from "vitest";
import { MunicipalFinances } from "./municipal-finances";

const finances = (overrides: Partial<ConstructorParameters<typeof MunicipalFinances>[0]>) => {
	return new MunicipalFinances({
		annuityPerResident: 100,
		debtPerResident: 1000,
		grossSavingsPerResident: 200,
		investmentPerResident: 300,
		operatingExpensePerResident: 900,
		operatingIncomePerResident: 1100,
		population: 5000,
		year: 2025,
		...overrides,
	});
};

describe(MunicipalFinances, () => {
	test("should divide the debt by the gross savings", () => {
		expect(finances({}).getDebtRepaymentYears()).toBe(5);
		expect(finances({ debtPerResident: 1234 }).getDebtRepaymentYears()).toBe(6.2);
	});

	test("should return 0 without debt", () => {
		expect(
			finances({ debtPerResident: 0, grossSavingsPerResident: -5 }).getDebtRepaymentYears(),
		).toBe(0);
	});

	test("should be unknown when gross savings are not positive", () => {
		expect(finances({ grossSavingsPerResident: 0 }).getDebtRepaymentYears()).toBeUndefined();
		expect(finances({ grossSavingsPerResident: -10 }).getDebtRepaymentYears()).toBeUndefined();
	});
});
