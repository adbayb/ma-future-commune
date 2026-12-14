import type { AircraftNoise } from "../../domain/aircraft-noise";
import type { CityBenchmark } from "../../domain/city-benchmark";
import type { Climate } from "../../domain/climate";
import type { HousingZone } from "../../domain/housing-zone";
import type { LocalServices } from "../../domain/local-services";
import type { MedicalAccess } from "../../domain/medical-access";
import type { MunicipalFinances } from "../../domain/municipal-finances";
import type { NaturalRisks } from "../../domain/natural-risks";
import type { PlanningDocument } from "../../domain/planning-document";
import type { PresidentialElection } from "../../domain/presidential-election";
import type { Rents } from "../../domain/rents";
import type { Transport } from "../../domain/transport";
import type { ListCitiesPort } from "./list-cities-port";

export type GetCityProfilesPort = {
	getCityProfiles: () => Promise<GetCityProfilesOutput>;
};

/**
 * Shares of the population by age group, in percent; `youthIndex` is people under 20 per 100 people
 * of 65 or more.
 */
type AgeOutput = {
	from15to24Share: number;
	from25to39Share: number;
	from40to54Share: number;
	from55to64Share: number;
	from65to79Share: number;
	from80Share: number;
	/** 65 years or more. */
	seniorShare: number;
	under15Share: number;
	under20Share: number;
	year: number;
	youthIndex: number | undefined;
};

type AircraftNoiseOutput = Pick<
	AircraftNoise,
	"airports" | "exposedAreaPercentage" | "year" | "zone"
> & {
	/** 3 (zone A), 2 (zone B) or 1 (zone C or D). */
	level: number;
};

/** Share of observed days with a bad or worse ATMO index, in percent. */
type AirQualityOutput = {
	badDaysShare: number | undefined;
	goodDaysShare: number | undefined;
	meanIndex: number;
	observedDays: number;
	year: number;
};

type BroadbandOutput = {
	/** ISO date. */
	date: string;
	/** Percent of premises eligible to fibre. */
	fibreCoverageShare: number | undefined;
	premises: number;
};

/** Dwellings authorised over the last full years. */
type BuildingPermitsOutput = {
	/** Dwellings authorised per year on average. */
	averagePerYear: number;
	fromYear: number;
	/** Yearly average per 1,000 existing dwellings. */
	perThousandDwellings: number | undefined;
	toYear: number;
};

/** Each section is `undefined` when its source has no data for the commune. */
type CityProfileOutput = CitySummaryOutput & {
	age: AgeOutput | undefined;
	/** `undefined`: no noise exposure plan known for the commune (or overseas, not covered). */
	aircraftNoise: AircraftNoiseOutput | undefined;
	airQuality: AirQualityOutput | undefined;
	areaKm2: number | undefined;
	benchmark: Pick<CityBenchmark, "burglaryComparison" | "scores" | "taxComparison">;
	broadband: BroadbandOutput | undefined;
	buildingPermits: BuildingPermitsOutput | undefined;
	/** Geographic center of the commune (WGS 84). */
	center: undefined | { latitude: number; longitude: number };
	climate: Climate | undefined;
	commuting: CommutingOutput | undefined;
	crime: CrimeOutput | undefined;
	/** Inhabitants per km². */
	density: number | undefined;
	developmentTax: DevelopmentTaxOutput | undefined;
	education: EducationOutput | undefined;
	employment: EmploymentOutput | undefined;
	energyPerformance: EnergyPerformanceOutput | undefined;
	housing: HousingOutput | undefined;
	housingZone: HousingZone["code"] | undefined;
	income: IncomeOutput | undefined;
	intercommunality: TerritoryOutput | undefined;
	landCover: LandCoverOutput | undefined;
	landPrices: LandPricesOutput | undefined;
	localServices: LocalServicesOutput | undefined;
	localTaxes: LocalTaxesOutput | undefined;
	medicalAccess: MedicalAccessOutput | undefined;
	municipalFinances: MunicipalFinancesOutput | undefined;
	naturalRisks: NaturalRisksOutput | undefined;
	planningDocument: PlanningDocumentOutput | undefined;
	populationTrend: PopulationTrendOutput | undefined;
	presidentialElection: PresidentialElection | undefined;
	realEstate: RealEstateOutput | undefined;
	region: TerritoryOutput | undefined;
	rents: RentsOutput | undefined;
	schools: SchoolsOutput | undefined;
	transport: Transport | undefined;
};

type CitySummaryOutput = Awaited<ReturnType<ListCitiesPort["listCities"]>>[number];

/** Shares of the employed residents, in percent. */
type CommutingOutput = {
	activeModesShare: number | undefined;
	carShare: number | undefined;
	employedResidents: number;
	localWorkShare: number | undefined;
	publicTransportShare: number | undefined;
	year: number;
};

type CrimeOutput = {
	offences: readonly {
		label: string;
		/** `undefined` when not published (small counts). */
		count: number | undefined;
		/** Per 1,000 inhabitants, or per 1,000 dwellings for burglaries. */
		ratePerThousand: number | undefined;
	}[];
	year: number;
};

/** Rates are in percent. */
type DevelopmentTaxOutput = {
	baseRate: number | undefined;
	/** Communal part, in euros, for a main residence of the given floor area. */
	estimate: undefined | { amount: number; floorArea: number };
	maxSectorRate: number | undefined;
	year: number;
};

/** Shares of the population aged 15 or more out of school, in percent. */
type EducationOutput = {
	baccalaureateShare: number;
	higherEducationShare: number;
	noDiplomaShare: number;
	secondaryShare: number;
	year: number;
};

type EmploymentOutput = {
	/** Percent of the labour force aged 15 to 64. */
	unemploymentRate: number;
	year: number;
};

/** Diagnostics (DPE) of existing homes; shares are in percent of the diagnostics. */
type EnergyPerformanceOutput = {
	diagnosticCount: number;
	dwellingsByClass: Readonly<Record<"A" | "B" | "C" | "D" | "E" | "F" | "G", number>>;
	/** Classes F and G (thermal sieves). */
	thermalSieveShare: number | undefined;
	year: number;
};

/** Profiles of every covered commune, sorted by name. */
type GetCityProfilesOutput = readonly CityProfileOutput[];

/** Shares are in percent. */
type HousingOutput = {
	dwellings: number;
	houseShare: number | undefined;
	/** Relative to main residences. */
	ownerOccupiedShare: number | undefined;
	secondaryResidenceShare: number | undefined;
	/** Occupied unfurnished social-rental homes as a share of main residences. */
	socialRentalShare: number | undefined;
	vacancyShare: number | undefined;
	year: number;
};

type IncomeOutput = {
	/** Euros per year and consumption unit. */
	medianLivingStandard: number | undefined;
	/** Percent. */
	povertyRate: number | undefined;
	year: number;
};

/** Shares of the territory, in percent. */
type LandCoverOutput = {
	agriculturalShare: number;
	artificialisedShare: number;
	consumedHectares: number | undefined;
	/** Natural, agricultural and forest land turned into built land over `consumptionPeriod`. */
	consumedShare: number | undefined;
	consumptionPeriod: undefined | { firstYear: number; lastYear: number };
	naturalShare: number;
	waterShare: number;
	year: number;
};

/** Building-land sales of plots suited to a single house, over a span of years. */
type LandPricesOutput = {
	fromYear: number;
	/** Square meters. */
	medianPlotArea: number;
	/** Euros. */
	medianPricePerSquareMeter: number;
	salesCount: number;
	toYear: number;
};

type LocalServicesOutput = {
	facilityCounts: LocalServices["facilityCounts"];
	year: number;
};

/** Rates are in percent. */
type LocalTaxesOutput = {
	/** Global TFPB rate split by local authority; `others` covers syndicates and special taxes. */
	developedLandBreakdown: undefined | { city: number; intercommunality: number; others: number };
	developedLandRate: number | undefined;
	/** Yearly amounts, in euros, for a reference cadastral rental value. */
	estimate: {
		propertyTax: number | undefined;
		rentalValue: number;
		wasteCollectionTax: number | undefined;
	};
	secondaryHousingRate: number | undefined;
	undevelopedLandRate: number | undefined;
	wasteCollectionRate: number | undefined;
	year: number;
};

type MedicalAccessOutput = Pick<MedicalAccess, "apl" | "aplUnder65" | "year"> & {
	/** Below the official threshold of 2.5 consultations per year and standardised inhabitant. */
	isDesert: boolean;
};

type MunicipalFinancesOutput = Pick<
	MunicipalFinances,
	| "annuityPerResident"
	| "debtPerResident"
	| "grossSavingsPerResident"
	| "investmentPerResident"
	| "operatingExpensePerResident"
	| "operatingIncomePerResident"
	| "population"
	| "year"
> & {
	/** Years needed to repay the debt with the gross savings; `undefined` when savings are negative. */
	debtRepaymentYears: number | undefined;
};

type NaturalRisksOutput = {
	clayShrinkSwellExposure: NaturalRisks["clayShrinkSwellExposure"];
	hazards: readonly string[];
	naturalDisasterCount: number | undefined;
	naturalDisasterEvents: NaturalRisks["naturalDisasterEvents"];
	/** 1 (low) to 3 (significant). */
	radonPotential: number | undefined;
	/** 1 (very low) to 5 (strong). */
	seismicZone: number | undefined;
};

type PlanningDocumentOutput = {
	/** ISO date. */
	approvalDate: string | undefined;
	kind: PlanningDocument["kind"];
};

/** Rates are in percent; the annual rate is compounded. */
type PopulationTrendOutput = {
	annualChangeRate: number;
	changeRate: number;
	fromPopulation: number;
	fromYear: number;
	toPopulation: number;
	toYear: number;
};

type PropertyMarketOutput = {
	/** Euros. */
	medianPricePerSquareMeter: number;
	salesCount: number | undefined;
};

type RealEstateOutput = {
	apartments: PropertyMarketOutput | undefined;
	/** Median price per square meter of each year, oldest first. */
	history: readonly YearlyValuesOutput[];
	houses: PropertyMarketOutput | undefined;
	year: number;
};

type RentsOutput = Pick<Rents, "apartments" | "history" | "houses" | "year"> & {
	/** Yearly asking rent over the median sale price, in percent, before vacancy, charges and taxes. */
	grossYield: number | undefined;
};

type SchoolsOutput = {
	highSchools: number;
	middleSchools: number;
	primarySchools: number;
};

type TerritoryOutput = CitySummaryOutput["department"];

type YearlyValuesOutput = {
	apartments: number | undefined;
	houses: number | undefined;
	year: number;
};
