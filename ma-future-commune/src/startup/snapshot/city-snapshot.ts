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

const realEstate = z.object({
	apartments: optional(propertyMarket),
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

const profileSchema = z.object({
	name: text,
	age: optional(age),
	areaKm2: optionalNumber,
	benchmark,
	broadband: optional(broadband),
	center: optional(z.object({ latitude: number, longitude: number })),
	code: text,
	crime: optional(crime),
	density: optionalNumber,
	department: territory,
	developmentTax: optional(developmentTax),
	education: optional(education),
	employment: optional(employment),
	housing: optional(housing),
	housingZone: optional(housingZone),
	income: optional(income),
	intercommunality: optional(territory),
	landPrices: optional(landPrices),
	localServices: optional(localServices),
	localTaxes: optional(localTaxes),
	naturalRisks: optional(naturalRisks),
	planningDocument: optional(planningDocument),
	population: number,
	populationTrend: optional(populationTrend),
	postalCodes: z.array(text),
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
