import {
	AgeStructure,
	AirQuality,
	AircraftNoise,
	BroadbandCoverage,
	BuildingPermits,
	Climate,
	Commuting,
	CrimeStatistics,
	DevelopmentTax,
	EducationStatistics,
	EmploymentStatistics,
	EnergyPerformance,
	HousingStock,
	HousingZone,
	IncomeStatistics,
	LandCover,
	LandSales,
	LocalServices,
	LocalTaxRates,
	MedicalAccess,
	MunicipalFinances,
	NaturalRisks,
	PlanningDocument,
	PopulationHistory,
	PresidentialElection,
	RealEstatePrices,
	Rents,
	SchoolOffer,
	Transport,
} from "../../hexagon";
import type { SourceName } from "./national-snapshot";

type Hydrator = (value: unknown) => unknown;

/*
 * JSON loses prototypes. Plain properties read from a source snapshot are given back to the
 * entity constructors; maps are already restored by the reader.
 */
const HYDRATORS: Partial<Record<SourceName, Hydrator>> = {
	ageStructure: (value) => {
		return new AgeStructure(value as ConstructorParameters<typeof AgeStructure>[0]);
	},
	aircraftNoise: (value) => {
		return new AircraftNoise(value as ConstructorParameters<typeof AircraftNoise>[0]);
	},
	airQuality: (value) => {
		return new AirQuality(value as ConstructorParameters<typeof AirQuality>[0]);
	},
	broadbandCoverage: (value) => {
		return new BroadbandCoverage(value as ConstructorParameters<typeof BroadbandCoverage>[0]);
	},
	buildingPermits: (value) => {
		return new BuildingPermits(value as ConstructorParameters<typeof BuildingPermits>[0]);
	},
	climate: (value) => {
		return new Climate(value as ConstructorParameters<typeof Climate>[0]);
	},
	commuting: (value) => {
		return new Commuting(value as ConstructorParameters<typeof Commuting>[0]);
	},
	crimeStatistics: (value) => {
		return new CrimeStatistics(value as ConstructorParameters<typeof CrimeStatistics>[0]);
	},
	developmentTax: (value) => {
		return new DevelopmentTax(value as ConstructorParameters<typeof DevelopmentTax>[0]);
	},
	educationStatistics: (value) => {
		return new EducationStatistics(
			value as ConstructorParameters<typeof EducationStatistics>[0],
		);
	},
	employmentStatistics: (value) => {
		return new EmploymentStatistics(
			value as ConstructorParameters<typeof EmploymentStatistics>[0],
		);
	},
	energyPerformance: (value) => {
		return new EnergyPerformance(value as ConstructorParameters<typeof EnergyPerformance>[0]);
	},
	housingStock: (value) => {
		return new HousingStock(value as ConstructorParameters<typeof HousingStock>[0]);
	},
	// Checkpoints written before the zone became an entity hold the bare code.
	housingZoning: (value) => {
		return typeof value === "string"
			? new HousingZone({ code: value as HousingZone["code"] })
			: new HousingZone(value as ConstructorParameters<typeof HousingZone>[0]);
	},
	incomeStatistics: (value) => {
		return new IncomeStatistics(value as ConstructorParameters<typeof IncomeStatistics>[0]);
	},
	landCover: (value) => {
		return new LandCover(value as ConstructorParameters<typeof LandCover>[0]);
	},
	landSales: (value) => {
		return new LandSales(value as ConstructorParameters<typeof LandSales>[0]);
	},
	localServices: (value) => {
		return new LocalServices(value as ConstructorParameters<typeof LocalServices>[0]);
	},
	localTaxRates: (value) => {
		return new LocalTaxRates(value as ConstructorParameters<typeof LocalTaxRates>[0]);
	},
	medicalAccess: (value) => {
		return new MedicalAccess(value as ConstructorParameters<typeof MedicalAccess>[0]);
	},
	municipalFinances: (value) => {
		return new MunicipalFinances(value as ConstructorParameters<typeof MunicipalFinances>[0]);
	},
	naturalRisks: (value) => {
		return new NaturalRisks(value as ConstructorParameters<typeof NaturalRisks>[0]);
	},
	planningDocument: (value) => {
		return new PlanningDocument(value as ConstructorParameters<typeof PlanningDocument>[0]);
	},
	populationHistory: (value) => {
		return new PopulationHistory(value as ConstructorParameters<typeof PopulationHistory>[0]);
	},
	presidentialElection: (value) => {
		return new PresidentialElection(
			value as ConstructorParameters<typeof PresidentialElection>[0],
		);
	},
	realEstatePrices: (value) => {
		return new RealEstatePrices(value as ConstructorParameters<typeof RealEstatePrices>[0]);
	},
	rents: (value) => {
		return new Rents(value as ConstructorParameters<typeof Rents>[0]);
	},
	schoolOffer: (value) => {
		return new SchoolOffer(value as ConstructorParameters<typeof SchoolOffer>[0]);
	},
	transport: (value) => {
		return new Transport(value as ConstructorParameters<typeof Transport>[0]);
	},
};

/**
 * Rebuild the domain entity of a source snapshot entry; sources without a hydrator are returned as
 * is.
 *
 * @param source - The source the entry comes from.
 * @param value - The entry read from JSON.
 * @returns The entity, with its behavior.
 */
export const hydrateLookupEntry = (source: SourceName, value: unknown): unknown => {
	const hydrate = HYDRATORS[source];

	return hydrate === undefined || value === undefined ? value : hydrate(value);
};
