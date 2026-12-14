import { describe, expect, test, vi } from "vitest";
import { AirQuality } from "../../hexagon/domain/air-quality";
import { AtmoFranceAirQualityAdapter } from "./atmo-france-air-quality-adapter";

const BAD_DAY_INDEX = new Map([
	[1, 1],
	[2, 4],
]);

const HEADER = "FID,code_qual,code_zone,date_ech";

// Mimics the WFS: every day of the requested month, in the format of the real response.
const getMonthText = (url: string) => {
	const filter = new URL(url).searchParams.get("CQL_FILTER") ?? "";
	const [, month] = /'2025-(\d\d)-01'/u.exec(filter) ?? [];
	const lastDay = Number(/-(\d\d)'$/u.exec(filter)?.[1]);
	const rows: string[] = [];

	for (let day = 1; day <= lastDay; day += 1) {
		const date = `2025-${month}-${String(day).padStart(2, "0")}`;
		// Lyon: index 1 on the 1st, 4 on the 2nd (bad), 3 otherwise; a duplicate keeps the worst.
		const index = BAD_DAY_INDEX.get(day) ?? 3;

		rows.push(
			`ind_atmo.fid--72efb9b8_1a26f4a974d_${day},${index},69123,${date}`,
			`ind_atmo.fid--72efb9b8_1a26f4a974d_${day}b,2,69123,${date}`,
			`ind_atmo.fid--72efb9b8_1a26f4a974d_${day}c,2,200000438,${date}`,
		);
	}

	// Paris is published on a single day only.
	if (month === "12") {
		rows.push("ind_atmo.fid--72efb9b8_1a26f4a974d_p,2,75056,2025-12-31");
	}

	return [HEADER, ...rows].join("\n");
};

describe("atmoFranceAirQuality with a stubbed WFS", () => {
	test("should count the days of the last full year and omit sparse or unknown communes", async () => {
		const getText = vi.fn(async (url: string) => {
			return Promise.resolve().then(() => {
				return getMonthText(url);
			});
		});

		const adapter = new AtmoFranceAirQualityAdapter(getText, () => {
			return new Date("2026-12-13");
		});

		const result = await adapter.findByCityCodes(["69123", "75056", "01001"]);

		expect(getText).toHaveBeenCalledTimes(12);
		expect(getText.mock.calls[1]?.[0]).toContain("typeNames=ind_atmo");

		expect(result.get("69123")).toStrictEqual(
			new AirQuality({
				badDays: 12,
				goodDays: 12,
				meanIndex: 3,
				observedDays: 365,
				year: 2025,
			}),
		);

		expect(result.has("75056")).toBe(false);
		expect(result.has("01001")).toBe(false);
		expect(result.has("200000438")).toBe(false);
	});
});
