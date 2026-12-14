import { describe, expect, test, vi } from "vitest";
import { LocalTaxRates } from "../../hexagon/domain/local-tax-rates";
import { DataEconomieGouvLocalTaxRatesAdapter } from "./data-economie-gouv-local-tax-rates-adapter";

describe("dataEconomieGouvLocalTaxRates with a stubbed API", () => {
	test("should query the rates of the latest fiscal year", async () => {
		const getJson = vi
			.fn()
			.mockResolvedValueOnce({ results: [{ exercice: "2024" }] })
			.mockResolvedValueOnce({
				results: [
					{
						e12vote: 44.5,
						e32vote: 0,
						insee_com: "44109",
						taux_global_tfb: 46.9,
						taux_global_tfnb: "60,2",
						// oxlint-disable-next-line unicorn/no-null -- The API returns `null` for missing rates.
						taux_global_th: null,
						taux_plein_teom: 0,
					},
				],
			});

		const result = await new DataEconomieGouvLocalTaxRatesAdapter(getJson).findByCityCodes([
			"44109",
		]);

		const where = new URL(String(getJson.mock.calls[1]?.[0])).searchParams.get("where");

		expect(where).toBe('insee_com IN ("44109") AND exercice="2024"');

		expect(result.get("44109")).toStrictEqual(
			new LocalTaxRates({
				developedLand: 46.9,
				developedLandCity: 44.5,
				developedLandIntercommunality: 0,
				secondaryHousing: undefined,
				undevelopedLand: 60.2,
				wasteCollection: undefined,
				year: 2024,
			}),
		);
	});
});
