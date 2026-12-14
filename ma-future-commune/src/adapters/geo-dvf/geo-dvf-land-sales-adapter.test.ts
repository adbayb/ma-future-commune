import { gzipSync, strToU8 } from "fflate";
import { describe, expect, test, vi } from "vitest";
import { LandSales } from "../../hexagon/domain/land-sales";
import { HttpError } from "../http";
import { GeoDvfLandSalesAdapter } from "./geo-dvf-land-sales-adapter";

const CSV = [
	"code_commune,id_mutation,nature_mutation,valeur_fonciere,id_parcelle,surface_terrain,code_nature_culture,type_local",
	'44109,"2025-1,a",Vente terrain à bâtir,100000,p1,500,AB,',
	'44109,"2025-1,a",Vente terrain à bâtir,100000,p1,500,AB,',
	'44109,"2025-1,a",Vente terrain à bâtir,100000,p2,200,J,',
	"44109,2025-2,Vente,300000,p3,400,S,Maison",
	"44109,2025-3,Vente,50000,p4,250,AB,",
	"44109,2025-4,Vente,80000,p5,300,AB,",
	"44109,2025-4,Vente,80000,p6,900,T,",
	"44001,2025-5,Vente,60000,p7,300,AB,",
].join("\n");

describe("geoDvfLandSales with a stubbed API", () => {
	test("should keep land-only transfers and skip unpublished years", async () => {
		const getText = vi
			.fn()
			.mockResolvedValueOnce(
				'<a href="/geo-dvf/latest/csv/2025/departements/44.csv.gz">44</a>',
			)
			.mockRejectedValueOnce(new HttpError("https://files.data.gouv.fr", 404));

		const getBytes = vi.fn().mockResolvedValue(gzipSync(strToU8(CSV)));

		const result = await new GeoDvfLandSalesAdapter({
			getBytes,
			getText,
			years: [2025, 2024],
		}).findByCityCodes(["44109", "44001"]);

		expect(getBytes).toHaveBeenCalledExactlyOnceWith(
			"https://files.data.gouv.fr/geo-dvf/latest/csv/2025/departements/44.csv.gz",
		);

		expect(result.get("44109")).toStrictEqual(
			new LandSales({
				fromYear: 2025,
				sales: [
					{ area: 700, price: 100_000 },
					{ area: 250, price: 50_000 },
				],
				toYear: 2025,
			}),
		);

		expect(result.get("44001")?.sales).toStrictEqual([{ area: 300, price: 60_000 }]);
	});
});
