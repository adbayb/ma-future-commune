import { describe, expect, test, vi } from "vitest";
import { MunicipalFinances } from "../../hexagon/domain/municipal-finances";
import { DataEconomieGouvMunicipalFinancesAdapter } from "./data-economie-gouv-municipal-finances-adapter";

const CSV = `﻿an;dep;icom;pop1;fprod;fcharge;fcaf;fdette;fannu;fequip
2025;021;011;81;845.46;781.68;82.47;6.54;0.0;533.48
2025;02A;004;76164;1478.85;1518.57;28.81;1243.85;152.08;382.0
2025;013;055;883466;1654.75;1623.96;118.83;1599.29;180.29;258.72
2025;104;411;157674;1682.44;1487.77;268.54;864.13;100.85;394.39
2025;055;050;0;;;;;;
`;

const createGetJson = () => {
	return vi.fn().mockResolvedValue({
		results: [
			{ dataset_id: "comptes-individuels-des-communes-fichier-global-2023-2024" },
			{ dataset_id: "comptes-individuels-des-communes-fichier-global-2025" },
			{ dataset_id: "comptes-individuels-des-communes-fichier-global-20090" },
			{ dataset_id: "comptes-individuels-des-communes-fichier-global-2008" },
			{ dataset_id: "comptes-individuels-des-collectivites" },
		],
	});
};

describe("dataEconomieGouvMunicipalFinances with a stubbed export", () => {
	test("should read the latest year and map DGFiP codes to INSEE codes", async () => {
		const getText = vi.fn().mockResolvedValue(CSV);

		const result = await new DataEconomieGouvMunicipalFinancesAdapter(
			createGetJson(),
			getText,
		).findByCityCodes(["21011", "2A004", "13055", "97411", "55050", "99999"]);

		const url = new URL(String(getText.mock.calls[0]?.[0]));

		expect(url.pathname).toContain(
			"comptes-individuels-des-communes-fichier-global-2025/exports/csv",
		);

		expect(url.searchParams.get("where")).toBe('an="2025"');

		expect(result.get("21011")).toStrictEqual(
			new MunicipalFinances({
				annuityPerResident: 0,
				debtPerResident: 6.54,
				grossSavingsPerResident: 82.47,
				investmentPerResident: 533.48,
				operatingExpensePerResident: 781.68,
				operatingIncomePerResident: 845.46,
				population: 81,
				year: 2025,
			}),
		);

		expect(result.get("2A004")?.debtPerResident).toBe(1243.85);
		expect(result.get("13055")?.population).toBe(883_466);
		expect(result.get("97411")?.grossSavingsPerResident).toBe(268.54);
		expect(result.has("55050")).toBe(false);
		expect(result.has("99999")).toBe(false);
	});
});
