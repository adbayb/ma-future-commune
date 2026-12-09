import { describe, expect, test } from "vitest";
import { z } from "zod";
import { GetCityProfiles } from "../../hexagon";
import { createFakeAdapters } from "../create-adapters";
import { parseCitySnapshot, serializeCitySnapshot } from "./city-snapshot";
import type { CitySnapshot } from "./city-snapshot";

const createSnapshot = async (): Promise<CitySnapshot> => {
	return {
		exportedAt: "2026-01-02T03:04:05.000Z",
		profiles: await new GetCityProfiles(createFakeAdapters()).getCityProfiles(),
		schemaVersion: 1,
	};
};

const omitNulls = (_key: string, value: unknown) => {
	return value === null ? undefined : value;
};

describe("city snapshot", () => {
	test("should round-trip full and incomplete profiles", async () => {
		const snapshot = await createSnapshot();

		expect(parseCitySnapshot(serializeCitySnapshot(snapshot))).toStrictEqual(snapshot);
	});

	test("should accept absent optional keys as well as null ones", async () => {
		const snapshot = await createSnapshot();
		const withoutNulls = JSON.stringify(JSON.parse(serializeCitySnapshot(snapshot)), omitNulls);

		expect(() => {
			return parseCitySnapshot(withoutNulls);
		}).not.toThrow();
	});

	test("should reject incompatible, truncated, and duplicate snapshots", async () => {
		const snapshot = await createSnapshot();
		const { profiles } = snapshot;

		expect(() => {
			return parseCitySnapshot("{");
		}).toThrow(SyntaxError);

		expect(() => {
			return parseCitySnapshot(serializeCitySnapshot({ ...snapshot, profiles: [] }));
		}).toThrow(z.ZodError);

		expect(() => {
			return parseCitySnapshot(
				serializeCitySnapshot({ ...snapshot, profiles: [...profiles, ...profiles] }),
			);
		}).toThrow("duplicate");

		expect(() => {
			return parseCitySnapshot('{"schemaVersion":2}');
		}).toThrow(z.ZodError);
	});
});
