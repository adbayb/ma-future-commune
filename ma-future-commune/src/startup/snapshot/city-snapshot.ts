import { z } from "zod";
import type { GetCityProfilesPort } from "../../hexagon";

type CityProfileOutput = GetCityProfilesOutput[number];

type GetCityProfilesOutput = Awaited<ReturnType<GetCityProfilesPort["getCityProfiles"]>>;

const optional = <Schema extends z.ZodType>(schema: Schema) => {
	return schema.nullish().transform((value) => {
		return value ?? undefined;
	});
};

const number = z.number();
const text = z.string();
const optionalNumber = optional(number);
const optionalText = optional(text);
const territory = z.object({ name: text, code: text });
const comparison = z.object({ median: number, peerCount: number });
const personaScore = z.object({ coverage: optionalNumber, score: optionalNumber });
const noScore = { coverage: undefined, score: undefined };

const benchmark = z.object({
	burglaryComparison: optional(comparison),
	// Snapshots published before the persona scores carry none: they render without scores until refreshed.
	scores: z
		.object({ buyer: personaScore, investor: personaScore, tenant: personaScore })
		.default({ buyer: noScore, investor: noScore, tenant: noScore }),
	taxComparison: optional(comparison),
});

const broadband = z.object({ date: text, fibreCoverageShare: optionalNumber, premises: number });
const offence = z.object({ label: text, count: optionalNumber, ratePerThousand: optionalNumber });
const crime = z.object({ offences: z.array(offence), year: number });
const developmentEstimate = z.object({ amount: number, floorArea: number });

const developmentTax = z.object({
	baseRate: optionalNumber,
	estimate: optional(developmentEstimate),
	maxSectorRate: optionalNumber,
	year: number,
});

const age = z.object({
	from15to24Share: number,
	from25to39Share: number,
	from40to54Share: number,
	from55to64Share: number,
	from65to79Share: number,
	from80Share: number,
	seniorShare: number,
	under15Share: number,
	under20Share: number,
	year: number,
	youthIndex: optionalNumber,
});

const education = z.object({
	baccalaureateShare: number,
	higherEducationShare: number,
	noDiplomaShare: number,
	secondaryShare: number,
	year: number,
});

const employment = z.object({ unemploymentRate: number, year: number });

const housing = z.object({
	dwellings: number,
	houseShare: optionalNumber,
	ownerOccupiedShare: optionalNumber,
	secondaryResidenceShare: optionalNumber,
	socialRentalShare: optionalNumber,
	vacancyShare: optionalNumber,
	year: number,
});

const housingZone = z.enum(["A", "Abis", "B1", "B2", "C"]);

const income = z.object({
	medianLivingStandard: optionalNumber,
	povertyRate: optionalNumber,
	year: number,
});

const landPrices = z.object({
	fromYear: number,
	medianPlotArea: number,
	medianPricePerSquareMeter: number,
	salesCount: number,
	toYear: number,
});

const facilityCounts = z.object({
	bakery: number,
	childcare: number,
	dentist: number,
	gendarmerie: number,
	generalPractitioner: number,
	hospital: number,
	pharmacy: number,
	police: number,
	postOffice: number,
	supermarket: number,
	swimmingPool: number,
	trainStation: number,
});

const localServices = z.object({ facilityCounts, year: number });
const taxBreakdown = z.object({ city: number, intercommunality: number, others: number });

const taxEstimate = z.object({
	propertyTax: optionalNumber,
	rentalValue: number,
	wasteCollectionTax: optionalNumber,
});

const localTaxes = z.object({
	developedLandBreakdown: optional(taxBreakdown),
	developedLandRate: optionalNumber,
	estimate: taxEstimate,
	secondaryHousingRate: optionalNumber,
	undevelopedLandRate: optionalNumber,
	wasteCollectionRate: optionalNumber,
	year: number,
});

const clayExposure = z.enum(["high", "low", "medium", "none"]);
const disasterEvent = z.object({ date: text, hazard: text });
const disasterEvents = z.array(disasterEvent);

const naturalRisks = z.object({
	clayShrinkSwellExposure: optional(clayExposure),
	hazards: z.array(text),
	naturalDisasterCount: optionalNumber,
	naturalDisasterEvents: optional(disasterEvents),
	radonPotential: optionalNumber,
	seismicZone: optionalNumber,
});

const planningKind = z.enum(["CC", "PLU", "PLUi", "POS", "RNU"]);
const planningDocument = z.object({ approvalDate: optionalText, kind: planningKind });

const populationTrend = z.object({
	annualChangeRate: number,
	changeRate: number,
	fromPopulation: number,
	fromYear: number,
	toPopulation: number,
	toYear: number,
});

const propertyMarket = z.object({ medianPricePerSquareMeter: number, salesCount: optionalNumber });

// Snapshots published before the price evolution have no history.
const yearlyValues = z
	.array(z.object({ apartments: optionalNumber, houses: optionalNumber, year: number }))
	.default([]);

const realEstate = z.object({
	apartments: optional(propertyMarket),
	history: yearlyValues,
	houses: optional(propertyMarket),
	year: number,
});

const rentMarket = z.object({
	isEstimated: z.boolean(),
	listingCount: number,
	rentPerSquareMeter: number,
});

const rents = z.object({
	apartments: optional(rentMarket),
	grossYield: optionalNumber,
	history: yearlyValues,
	houses: optional(rentMarket),
	year: number,
});

const schools = z.object({ highSchools: number, middleSchools: number, primarySchools: number });
const line = z.object({ name: text, mode: text, stations: z.array(text) });
const plannedStation = z.object({ name: text, station: text, status: text });
const plannedStations = z.array(plannedStation);

const transport = z.object({
	lines: z.array(line),
	planned: optional(plannedStations),
	source: z.enum(["ile-de-france-mobilites", "sncf"]),
});

const aircraftNoise = z.object({
	airports: z.array(text),
	exposedAreaPercentage: number,
	level: number,
	year: number,
	zone: z.enum(["A", "B", "C", "D"]),
});

const airQuality = z.object({
	badDaysShare: optionalNumber,
	goodDaysShare: optionalNumber,
	meanIndex: number,
	observedDays: number,
	year: number,
});

const buildingPermits = z.object({
	averagePerYear: number,
	fromYear: number,
	perThousandDwellings: optionalNumber,
	toYear: number,
});

const climate = z.object({
	annualRainfallMm: number,
	frostDaysPerYear: optionalNumber,
	hotDaysPerYear: optionalNumber,
	meanTemperatureCelsius: number,
	period: text,
	stationAltitudeM: optionalNumber,
	stationDistanceKm: number,
	stationName: text,
	sunshineHoursPerYear: optionalNumber,
	sunshineStationDistanceKm: optionalNumber,
});

const commuting = z.object({
	activeModesShare: optionalNumber,
	carShare: optionalNumber,
	employedResidents: number,
	localWorkShare: optionalNumber,
	publicTransportShare: optionalNumber,
	year: number,
});

const energyClasses = z.object({
	A: number,
	B: number,
	C: number,
	D: number,
	E: number,
	F: number,
	G: number,
});

const energyPerformance = z.object({
	diagnosticCount: number,
	dwellingsByClass: energyClasses,
	thermalSieveShare: optionalNumber,
	year: number,
});

const landCover = z.object({
	agriculturalShare: number,
	artificialisedShare: number,
	consumedHectares: optionalNumber,
	consumedShare: optionalNumber,
	consumptionPeriod: optional(z.object({ firstYear: number, lastYear: number })),
	naturalShare: number,
	waterShare: number,
	year: number,
});

const medicalAccess = z.object({
	apl: number,
	aplUnder65: number,
	isDesert: z.boolean(),
	year: number,
});

const municipalFinances = z.object({
	annuityPerResident: number,
	debtPerResident: number,
	debtRepaymentYears: optionalNumber,
	grossSavingsPerResident: number,
	investmentPerResident: number,
	operatingExpensePerResident: number,
	operatingIncomePerResident: number,
	population: number,
	year: number,
});

const electionCandidate = z.object({ name: text, share: number, votes: number });

const electionRound = z.object({
	blankOrNullShare: number,
	candidates: z.array(electionCandidate),
	round: z.union([z.literal(1), z.literal(2)]),
	turnout: number,
});

const presidentialElection = z.object({ rounds: z.array(electionRound), year: number });

const profileSchema = z.object({
	name: text,
	age: optional(age),
	aircraftNoise: optional(aircraftNoise),
	airQuality: optional(airQuality),
	areaKm2: optionalNumber,
	benchmark,
	broadband: optional(broadband),
	buildingPermits: optional(buildingPermits),
	center: optional(z.object({ latitude: number, longitude: number })),
	climate: optional(climate),
	code: text,
	commuting: optional(commuting),
	crime: optional(crime),
	density: optionalNumber,
	department: territory,
	developmentTax: optional(developmentTax),
	education: optional(education),
	employment: optional(employment),
	energyPerformance: optional(energyPerformance),
	housing: optional(housing),
	housingZone: optional(housingZone),
	income: optional(income),
	intercommunality: optional(territory),
	landCover: optional(landCover),
	landPrices: optional(landPrices),
	localServices: optional(localServices),
	localTaxes: optional(localTaxes),
	medicalAccess: optional(medicalAccess),
	municipalFinances: optional(municipalFinances),
	naturalRisks: optional(naturalRisks),
	planningDocument: optional(planningDocument),
	population: number,
	populationTrend: optional(populationTrend),
	postalCodes: z.array(text),
	presidentialElection: optional(presidentialElection),
	realEstate: optional(realEstate),
	region: optional(territory),
	rents: optional(rents),
	schools: optional(schools),
	slug: text,
	transport: optional(transport),
}) satisfies z.ZodType<CityProfileOutput>;

const snapshotSchema = z.object({
	exportedAt: z.iso.datetime(),
	profiles: z.array(profileSchema).min(1),
	schemaVersion: z.literal(1),
});

export type CitySnapshot = {
	exportedAt: string;
	profiles: GetCityProfilesOutput;
	schemaVersion: 1;
};

/**
 * Serialize optional values explicitly so missing and invalid fields remain distinguishable.
 *
 * @param snapshot - Snapshot to encode.
 * @returns JSON using null for absent values.
 */
export const serializeCitySnapshot = (snapshot: CitySnapshot) => {
	return JSON.stringify(snapshot, (_key, value: unknown) => {
		if (typeof value === "number" && !Number.isFinite(value)) {
			throw new TypeError("Snapshot contains a non-finite number");
		}

		// oxlint-disable-next-line unicorn/no-null -- The snapshot JSON contract encodes absent fields as null.
		return value === undefined ? null : value;
	});
};

/**
 * Reject malformed, incompatible, empty, or duplicate snapshots.
 *
 * @param json - Serialized snapshot.
 * @returns The validated snapshot.
 */
export const parseCitySnapshot = (json: string): CitySnapshot => {
	const snapshot = snapshotSchema.parse(JSON.parse(json) as unknown);

	const codes = new Set(
		snapshot.profiles.map(({ code }) => {
			return code;
		}),
	);

	const slugs = new Set(
		snapshot.profiles.map(({ slug }) => {
			return slug;
		}),
	);

	if (codes.size !== snapshot.profiles.length || slugs.size !== snapshot.profiles.length) {
		throw new Error("Snapshot contains duplicate city codes or slugs");
	}

	return snapshot;
};
