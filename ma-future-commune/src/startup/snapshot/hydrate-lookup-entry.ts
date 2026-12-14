import {
	AgeStructure,
	AirQuality,
	AircraftNoise,
	BroadbandCoverage,
	BuildingPermits,
	Commuting,
	DevelopmentTax,
	EducationStatistics,
	EmploymentStatistics,
	EnergyPerformance,
	HousingStock,
	LandCover,
	LandSales,
	LocalTaxRates,
	MedicalAccess,
	MunicipalFinances,
	PopulationHistory,
	Rents,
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
	commuting: (value) => {
		return new Commuting(value as ConstructorParameters<typeof Commuting>[0]);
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
	landCover: (value) => {
		return new LandCover(value as ConstructorParameters<typeof LandCover>[0]);
	},
	landSales: (value) => {
		return new LandSales(value as ConstructorParameters<typeof LandSales>[0]);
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
	populationHistory: (value) => {
		return new PopulationHistory(value as ConstructorParameters<typeof PopulationHistory>[0]);
	},
	rents: (value) => {
		return new Rents(value as ConstructorParameters<typeof Rents>[0]);
	},
};

/**
 * Rebuild the domain entity of a source snapshot entry; data-only sources are returned as is.
 *
 * @param source - The source the entry comes from.
 * @param value - The entry read from JSON.
 * @returns The entity, with its behavior.
 */
export const hydrateLookupEntry = (source: SourceName, value: unknown): unknown => {
	const hydrate = HYDRATORS[source];

	return hydrate === undefined || value === undefined ? value : hydrate(value);
};
