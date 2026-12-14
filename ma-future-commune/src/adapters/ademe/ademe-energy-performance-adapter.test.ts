import { describe, expect, test, vi } from "vitest";
import { EnergyPerformance } from "../../hexagon/domain/energy-performance";
import { AdemeEnergyPerformanceAdapter } from "./ademe-energy-performance-adapter";

describe("ademeEnergyPerformance with a stubbed API", () => {
	test("should aggregate the diagnostics per class and sum the arrondissements", async () => {
		const getJson = vi
			.fn()
			.mockResolvedValueOnce({ metric: "2026-12-09" })
			.mockResolvedValueOnce({
				aggs: [
					{
						aggs: [
							{ total: 25_653, value: "C" },
							{ total: 3743, value: "F" },
							{ total: 2099, value: "G" },
							{ total: 646, value: "A" },
						],
						total: 32_141,
						value: "21231",
					},
					{
						aggs: [
							{ total: 8, value: "B" },
							{ total: 6, value: "F" },
						],
						total: 14,
						value: "75056",
					},
					{
						aggs: [
							{ total: 1035, value: "F" },
							{ total: 66, value: "B" },
						],
						total: 1101,
						value: "75101",
					},
				],
				total: 33_256,
			});

		const result = await new AdemeEnergyPerformanceAdapter(getJson).findByCityCodes([
			"21231",
			"75056",
			"01001",
		]);

		const qs = new URL(String(getJson.mock.calls[1]?.[0])).searchParams.get("qs");

		expect(qs).toContain('"75056" OR "75101"');

		expect(result.get("21231")).toStrictEqual(
			new EnergyPerformance({
				dwellingsByClass: { A: 646, B: 0, C: 25_653, D: 0, E: 0, F: 3743, G: 2099 },
				year: 2026,
			}),
		);

		expect(result.get("75056")?.dwellingsByClass).toStrictEqual({
			A: 0,
			B: 74,
			C: 0,
			D: 0,
			E: 0,
			F: 1041,
			G: 0,
		});

		expect(result.has("01001")).toBe(false);
	});
});
