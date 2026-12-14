import { describe, expect, test, vi } from "vitest";
import { Commuting } from "../../hexagon/domain/commuting";
import { InseeMelodiCommutingAdapter } from "./insee-melodi-commuting-adapter";
import type { MelodiObservation, MelodiSource } from "./melodi";

// Real 2023 values of Nantes (44109), as published in DS_RP_NAVETTES_PRINC.
const observation = (
	key: string,
	keyDimension: "TRANS" | "WORK_AREA",
	value: number,
	year = 2023,
): MelodiObservation => {
	const dimensions =
		keyDimension === "TRANS"
			? { TRANS: key, WORK_AREA: "_T" }
			: { TRANS: "_T", WORK_AREA: key };

	return { key, cityCode: "44109", dimensions, value, year };
};

const modes = (year = 2023) => {
	return [
		observation("1", "TRANS", 6186.61751, year),
		observation("2", "TRANS", 14_998.41567, year),
		observation("3", "TRANS", 21_832.47562, year),
		observation("4", "TRANS", 2585.00044, year),
		observation("5", "TRANS", 62_164.03045, year),
		observation("6", "TRANS", 43_297.81181, year),
		observation("_T", "TRANS", 151_064.35149, year),
	];
};

const workAreas = [
	observation("10", "WORK_AREA", 103_597.58063),
	observation("21", "WORK_AREA", 38_431.88186),
	observation("22", "WORK_AREA", 3527.3383),
	observation("23", "WORK_AREA", 5264.44498),
	observation("24T30", "WORK_AREA", 243.10572),
	observation("_T", "WORK_AREA", 151_064.35149),
];

const createSource = (trans: MelodiObservation[]) => {
	return vi.fn<MelodiSource>().mockImplementation(async (query) => {
		return Promise.resolve().then(() => {
			return query.keyDimension === "TRANS" ? trans : workAreas;
		});
	});
};

describe("inseeMelodiCommuting", () => {
	test("should combine the modes and the places of work", async () => {
		const result = await new InseeMelodiCommutingAdapter(createSource(modes())).findByCityCodes(
			["44109", "74010"],
		);

		expect(Object.fromEntries(result)).toStrictEqual({
			"44109": new Commuting({
				car: 62_164,
				cycling: 21_832,
				employedResidents: 151_064,
				noTransport: 6187,
				publicTransport: 43_298,
				twoWheelers: 2585,
				walking: 14_998,
				workElsewhere: 5507,
				workInCity: 103_598,
				workInDepartment: 38_432,
				workInRegion: 3527,
				year: 2023,
			}),
		});
	});

	test("should skip communes whose breakdowns come from different years", async () => {
		const result = await new InseeMelodiCommutingAdapter(
			createSource(modes(2017)),
		).findByCityCodes(["44109"]);

		expect(result.size).toBe(0);
	});
});
