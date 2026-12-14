import { readFileSync } from "node:fs";
import { GetCityProfiles, ListCities } from "../../hexagon";
import type { GetCityProfilesPort, ListCitiesPort } from "../../hexagon";
import { createFakeAdapters } from "../create-adapters";
import { parseCitySnapshot } from "../snapshot/city-snapshot";
import { computeNationalMedians } from "./views/react/national-medians";
import type { NationalMedians } from "./views/react/national-medians";

type GetCityProfilesOutput = Awaited<ReturnType<GetCityProfilesPort["getCityProfiles"]>>;

type ListCitiesOutput = Awaited<ReturnType<ListCitiesPort["listCities"]>>;

const DATA_SOURCE = process.env.DATA_SOURCE ?? "fake";

if (DATA_SOURCE !== "fake" && DATA_SOURCE !== "snapshot") {
	throw new Error("DATA_SOURCE must be 'fake' or 'snapshot'");
}

const snapshot =
	DATA_SOURCE === "snapshot"
		? parseCitySnapshot(
				readFileSync(process.env.SNAPSHOT_FILE ?? "snapshot/cities.json", "utf8"),
			)
		: undefined;

const dependencies = createFakeAdapters();
const listCitiesUseCase = new ListCities(dependencies.cityDirectory);
const getCityProfilesUseCase = new GetCityProfiles(dependencies);
let cityProfiles: Promise<GetCityProfilesOutput> | undefined;

export const isDemoData = DATA_SOURCE === "fake";
export const snapshotExportedAt = snapshot?.exportedAt;

export const listCities = async (): Promise<ListCitiesOutput> => {
	return snapshot?.profiles ?? listCitiesUseCase.listCities();
};

/**
 * Every page of a build shares the same profiles.
 *
 * @returns All covered commune profiles.
 */
export const getCityProfiles = async (): Promise<GetCityProfilesOutput> => {
	cityProfiles ??=
		snapshot === undefined
			? getCityProfilesUseCase.getCityProfiles()
			: Promise.resolve(snapshot.profiles);

	return cityProfiles;
};

let nationalMedians: Promise<NationalMedians> | undefined;

/**
 * Medians of the figures of every commune, which city pages compare their own figures with.
 *
 * @returns The national medians, computed once per build.
 */
export const getNationalMedians = async (): Promise<NationalMedians> => {
	nationalMedians ??= computeMedians();

	return nationalMedians;
};

const computeMedians = async () => {
	return computeNationalMedians(await getCityProfiles());
};
