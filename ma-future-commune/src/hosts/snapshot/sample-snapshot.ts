import type { GetCityProfiles, GetCityProfilesPort } from "../../hexagon";
import type { CitySnapshot } from "./city-snapshot";

type CityProfileOutput = Awaited<ReturnType<GetCityProfilesPort["getCityProfiles"]>>[number];

type GetCityProfilesDependencies = ConstructorParameters<typeof GetCityProfiles>[0];

/**
 * Communes exercising known edge cases: municipal arrondissements, Corsica, overseas departments,
 * intercommunal plans, and small rural communes.
 */
const SAMPLE_CITY_CODES: ReadonlySet<string> = new Set([
	"2A004",
	"01001",
	"02001",
	"13055",
	"21010",
	"21011",
	"44109",
	"55050",
	"69123",
	"74010",
	"75056",
	"78490",
	"97411",
	"97608",
]);

// Missing sample sections are diagnostic; national ingestion enforces source coverage.
const SECTIONS = [
	"age",
	"aircraftNoise",
	"airQuality",
	"broadband",
	"buildingPermits",
	"climate",
	"commuting",
	"crime",
	"developmentTax",
	"education",
	"employment",
	"energyPerformance",
	"housing",
	"income",
	"landCover",
	"landPrices",
	"localServices",
	"localTaxes",
	"medicalAccess",
	"municipalFinances",
	"naturalRisks",
	"planningDocument",
	"populationTrend",
	"presidentialElection",
	"realEstate",
	"rents",
	"schools",
	"transport",
] as const satisfies readonly (keyof CityProfileOutput)[];

/**
 * Restrict ingestion to the sample communes so every source is exercised within minutes.
 *
 * @param dependencies - Data sources.
 * @returns The same sources, with a filtered directory.
 */
export const restrictToSample = (
	dependencies: GetCityProfilesDependencies,
): GetCityProfilesDependencies => {
	const { cityDirectory } = dependencies;

	return {
		...dependencies,
		cityDirectory: {
			async findAll() {
				const cities = await cityDirectory.findAll();

				return cities.filter((city) => {
					return SAMPLE_CITY_CODES.has(city.code);
				});
			},
		},
	};
};

/**
 * Reject an empty directory and warn about missing sections in the small sample. National ingestion
 * checks source coverage and can reuse previous source snapshots after an outage.
 *
 * @param snapshot - Sample export.
 */
export const validateSampleSnapshot = (snapshot: CitySnapshot) => {
	if (snapshot.profiles.length === 0) {
		throw new Error("Sample snapshot has no communes");
	}

	const missingSections = SECTIONS.filter((section) => {
		return snapshot.profiles.every((profile) => {
			return profile[section] === undefined;
		});
	});

	if (missingSections.length > 0) {
		console.warn(
			`Sample snapshot has no data for: ${missingSections.join(", ")}. Continuing to national source coverage checks.`,
		);
	}
};
