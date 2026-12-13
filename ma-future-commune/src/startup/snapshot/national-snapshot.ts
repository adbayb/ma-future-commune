import type { GetCityProfiles, GetCityProfilesPort } from "../../hexagon";
import type { CitySnapshot } from "./city-snapshot";

type CityProfileOutput = Awaited<ReturnType<GetCityProfilesPort["getCityProfiles"]>>[number];

type GetCityProfilesDependencies = ConstructorParameters<typeof GetCityProfiles>[0];

type Lookups = Omit<GetCityProfilesDependencies, "cityDirectory">;

const MIN_COMMUNES = 30_000;
const MIN_RETAINED_SHARE = 0.5;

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
	"housingZone",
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

// Each profile section is derived from one lookup, so a lookup never covers fewer communes.
const LOOKUP_SECTIONS = {
	ageStructure: "age",
	aircraftNoise: "aircraftNoise",
	airQuality: "airQuality",
	broadbandCoverage: "broadband",
	buildingPermits: "buildingPermits",
	climate: "climate",
	commuting: "commuting",
	crimeStatistics: "crime",
	developmentTax: "developmentTax",
	educationStatistics: "education",
	employmentStatistics: "employment",
	energyPerformance: "energyPerformance",
	housingStock: "housing",
	housingZoning: "housingZone",
	incomeStatistics: "income",
	landCover: "landCover",
	landSales: "landPrices",
	localServices: "localServices",
	localTaxRates: "localTaxes",
	medicalAccess: "medicalAccess",
	municipalFinances: "municipalFinances",
	naturalRisks: "naturalRisks",
	planningDocument: "planningDocument",
	populationHistory: "populationTrend",
	presidentialElection: "presidentialElection",
	realEstatePrices: "realEstate",
	rents: "rents",
	schoolOffer: "schools",
	transport: "transport",
} as const satisfies Record<keyof Lookups, (typeof SECTIONS)[number]>;

const countSection = (
	snapshot: CitySnapshot | undefined,
	section: (typeof SECTIONS)[number],
): number => {
	return (
		snapshot?.profiles.filter((profile) => {
			return profile[section] !== undefined;
		}).length ?? 0
	);
};

export type SourceName = keyof Lookups;
/** Every per-commune source, in a stable order. */
export const SOURCE_NAMES = Object.keys(LOOKUP_SECTIONS) as readonly SourceName[];

/**
 * Fail as soon as one source is clearly incomplete, instead of after every other source has
 * finished. `validateNationalSnapshot` still checks the final profiles.
 *
 * @param name - The source.
 * @param lookup - Its lookup.
 * @param previous - Last successful export, when available.
 * @returns The same lookup, guarded.
 */
export const guardNationalSource = <Name extends SourceName>(
	name: Name,
	lookup: Lookups[Name],
	previous?: CitySnapshot,
): Lookups[Name] => {
	const section = LOOKUP_SECTIONS[name];
	const previousCount = countSection(previous, section);
	const startedAt = Date.now();

	return {
		async findByCityCodes(cityCodes: readonly string[]) {
			const result = await lookup.findByCityCodes(cityCodes);
			const minutes = ((Date.now() - startedAt) / 60_000).toFixed(1);

			console.log(
				`[${name}] ${result.size}/${cityCodes.length} communes after ${minutes} min`,
			);

			if (result.size === 0 || result.size < previousCount * MIN_RETAINED_SHARE) {
				throw new Error(
					`National snapshot has insufficient ${section} coverage: ${result.size} communes, previously ${previousCount}`,
				);
			}

			return result;
		},
	} as Lookups[Name];
};

/**
 * Fail before querying any source when the national directory is duplicated or incomplete.
 *
 * @param cityDirectory - The national directory.
 * @param previous - Last successful export, when available.
 * @returns The same directory, guarded.
 */
export const guardNationalDirectory = (
	cityDirectory: GetCityProfilesDependencies["cityDirectory"],
	previous?: CitySnapshot,
): GetCityProfilesDependencies["cityDirectory"] => {
	return {
		async findAll() {
			const cities = await cityDirectory.findAll();

			const codes = new Set(
				cities.map(({ code }) => {
					return code;
				}),
			);

			if (codes.size !== cities.length) {
				throw new Error("City directory contains duplicate city codes");
			}

			if (cities.length < MIN_COMMUNES) {
				throw new Error(`National snapshot has fewer than ${MIN_COMMUNES} communes`);
			}

			if (
				previous !== undefined &&
				cities.length < previous.profiles.length * MIN_RETAINED_SHARE
			) {
				throw new Error("National snapshot lost more than half of its communes");
			}

			return cities;
		},
	};
};

/**
 * Reject incomplete national exports, including large source regressions.
 *
 * @param snapshot - New export.
 * @param previous - Last successful export, when available.
 */
export const validateNationalSnapshot = (snapshot: CitySnapshot, previous?: CitySnapshot) => {
	if (snapshot.profiles.length < MIN_COMMUNES) {
		throw new Error(`National snapshot has fewer than ${MIN_COMMUNES} communes`);
	}

	if (
		previous !== undefined &&
		snapshot.profiles.length < previous.profiles.length * MIN_RETAINED_SHARE
	) {
		throw new Error("National snapshot lost more than half of its communes");
	}

	for (const section of SECTIONS) {
		const count = countSection(snapshot, section);
		const previousCount = countSection(previous, section);

		if (count === 0 || count < previousCount * MIN_RETAINED_SHARE) {
			throw new Error(`National snapshot has insufficient ${section} coverage`);
		}
	}
};
