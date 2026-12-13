import { getAgeProfile } from "../domain/age-structure";
import type { AgeStructure } from "../domain/age-structure";
import { getBadAirDaysShare, getGoodAirDaysShare } from "../domain/air-quality";
import type { AirQuality } from "../domain/air-quality";
import { getAircraftNoiseLevel } from "../domain/aircraft-noise";
import type { AircraftNoise } from "../domain/aircraft-noise";
import type { BroadbandCoverage } from "../domain/broadband-coverage";
import { getFibreCoverageShare } from "../domain/broadband-coverage";
import {
	getAuthorisedDwellingsPerThousand,
	getAverageAuthorisedDwellings,
} from "../domain/building-permits";
import type { BuildingPermits } from "../domain/building-permits";
import type { City } from "../domain/city";
import { compareCitiesByName, getPopulationDensity, summarizeCity } from "../domain/city";
import { benchmarkCities } from "../domain/city-score";
import type { ScoreInput } from "../domain/city-score";
import type { Climate } from "../domain/climate";
import {
	getActiveModesShare,
	getCarShare,
	getLocalWorkShare,
	getPublicTransportShare,
} from "../domain/commuting";
import type { Commuting } from "../domain/commuting";
import type { DevelopmentTax } from "../domain/development-tax";
import { estimateDevelopmentTax, REFERENCE_FLOOR_AREA } from "../domain/development-tax";
import type { EducationStatistics } from "../domain/education-statistics";
import { getEducationShares } from "../domain/education-statistics";
import type { EmploymentStatistics } from "../domain/employment-statistics";
import { getUnemploymentRate } from "../domain/employment-statistics";
import { getDiagnosticCount, getThermalSieveShare } from "../domain/energy-performance";
import type { EnergyPerformance } from "../domain/energy-performance";
import type { HousingStock } from "../domain/housing-stock";
import { getHousingShares } from "../domain/housing-stock";
import { getConsumedShare, getLandUseShares } from "../domain/land-cover";
import type { LandCover } from "../domain/land-cover";
import { summarizeLandSales } from "../domain/land-sales";
import type { LocalTaxRates } from "../domain/local-tax-rates";
import {
	estimatePropertyTaxBill,
	getDevelopedLandBreakdown,
	REFERENCE_RENTAL_VALUE,
} from "../domain/local-tax-rates";
import { isMedicalDesert } from "../domain/medical-access";
import type { MedicalAccess } from "../domain/medical-access";
import { getDebtRepaymentYears } from "../domain/municipal-finances";
import type { MunicipalFinances } from "../domain/municipal-finances";
import { getPopulationTrend } from "../domain/population-history";
import { getGrossYield } from "../domain/rents";
import type { AgeStructurePort } from "../ports/driven/age-structure-port";
import type { AirQualityPort } from "../ports/driven/air-quality-port";
import type { AircraftNoisePort } from "../ports/driven/aircraft-noise-port";
import type { BroadbandCoveragePort } from "../ports/driven/broadband-coverage-port";
import type { BuildingPermitsPort } from "../ports/driven/building-permits-port";
import type { CityDirectoryPort } from "../ports/driven/city-directory-port";
import type { ClimatePort } from "../ports/driven/climate-port";
import type { CommutingPort } from "../ports/driven/commuting-port";
import type { CrimeStatisticsPort } from "../ports/driven/crime-statistics-port";
import type { DevelopmentTaxPort } from "../ports/driven/development-tax-port";
import type { EducationStatisticsPort } from "../ports/driven/education-statistics-port";
import type { EmploymentStatisticsPort } from "../ports/driven/employment-statistics-port";
import type { EnergyPerformancePort } from "../ports/driven/energy-performance-port";
import type { HousingStockPort } from "../ports/driven/housing-stock-port";
import type { HousingZoningPort } from "../ports/driven/housing-zoning-port";
import type { IncomeStatisticsPort } from "../ports/driven/income-statistics-port";
import type { LandCoverPort } from "../ports/driven/land-cover-port";
import type { LandSalesPort } from "../ports/driven/land-sales-port";
import type { LocalServicesPort } from "../ports/driven/local-services-port";
import type { LocalTaxRatesPort } from "../ports/driven/local-tax-rates-port";
import type { MedicalAccessPort } from "../ports/driven/medical-access-port";
import type { MunicipalFinancesPort } from "../ports/driven/municipal-finances-port";
import type { NaturalRisksPort } from "../ports/driven/natural-risks-port";
import type { PlanningDocumentPort } from "../ports/driven/planning-document-port";
import type { PopulationHistoryPort } from "../ports/driven/population-history-port";
import type { PresidentialElectionPort } from "../ports/driven/presidential-election-port";
import type { RealEstatePricesPort } from "../ports/driven/real-estate-prices-port";
import type { RentsPort } from "../ports/driven/rents-port";
import type { SchoolOfferPort } from "../ports/driven/school-offer-port";
import type { TransportPort } from "../ports/driven/transport-port";
import type { GetCityProfilesPort } from "../ports/driver/get-city-profiles-port";

type AgeOutput = NonNullable<CityProfileOutput["age"]>;

type AircraftNoiseOutput = NonNullable<CityProfileOutput["aircraftNoise"]>;

type AirQualityOutput = NonNullable<CityProfileOutput["airQuality"]>;

type BroadbandOutput = NonNullable<CityProfileOutput["broadband"]>;

type BuildingPermitsOutput = NonNullable<CityProfileOutput["buildingPermits"]>;

type CityProfileOutput = GetCityProfilesOutput[number];

type CommutingOutput = NonNullable<CityProfileOutput["commuting"]>;

type DevelopmentTaxOutput = NonNullable<CityProfileOutput["developmentTax"]>;

type EducationOutput = NonNullable<CityProfileOutput["education"]>;

type EmploymentOutput = NonNullable<CityProfileOutput["employment"]>;

type EnergyPerformanceOutput = NonNullable<CityProfileOutput["energyPerformance"]>;

type GetCityProfilesDependencies = {
	ageStructure: AgeStructurePort;
	aircraftNoise: AircraftNoisePort;
	airQuality: AirQualityPort;
	broadbandCoverage: BroadbandCoveragePort;
	buildingPermits: BuildingPermitsPort;
	cityDirectory: CityDirectoryPort;
	climate: ClimatePort;
	commuting: CommutingPort;
	crimeStatistics: CrimeStatisticsPort;
	developmentTax: DevelopmentTaxPort;
	educationStatistics: EducationStatisticsPort;
	employmentStatistics: EmploymentStatisticsPort;
	energyPerformance: EnergyPerformancePort;
	housingStock: HousingStockPort;
	housingZoning: HousingZoningPort;
	incomeStatistics: IncomeStatisticsPort;
	landCover: LandCoverPort;
	landSales: LandSalesPort;
	localServices: LocalServicesPort;
	localTaxRates: LocalTaxRatesPort;
	medicalAccess: MedicalAccessPort;
	municipalFinances: MunicipalFinancesPort;
	naturalRisks: NaturalRisksPort;
	planningDocument: PlanningDocumentPort;
	populationHistory: PopulationHistoryPort;
	presidentialElection: PresidentialElectionPort;
	realEstatePrices: RealEstatePricesPort;
	rents: RentsPort;
	schoolOffer: SchoolOfferPort;
	transport: TransportPort;
};

type GetCityProfilesOutput = Awaited<ReturnType<GetCityProfilesPort["getCityProfiles"]>>;

type HousingOutput = NonNullable<CityProfileOutput["housing"]>;

type LandCoverOutput = NonNullable<CityProfileOutput["landCover"]>;

type LocalTaxesOutput = NonNullable<CityProfileOutput["localTaxes"]>;

type MedicalAccessOutput = NonNullable<CityProfileOutput["medicalAccess"]>;

type MunicipalFinancesOutput = NonNullable<CityProfileOutput["municipalFinances"]>;

type NaturalRisksOutput = NonNullable<CityProfileOutput["naturalRisks"]>;

type RealEstateOutput = NonNullable<CityProfileOutput["realEstate"]>;

type RentsOutput = NonNullable<CityProfileOutput["rents"]>;

export class GetCityProfiles implements GetCityProfilesPort {
	private readonly dependencies: GetCityProfilesDependencies;

	public constructor(dependencies: GetCityProfilesDependencies) {
		this.dependencies = dependencies;
	}

	public async getCityProfiles(): Promise<GetCityProfilesOutput> {
		const { cityDirectory, ...lookups } = this.dependencies;
		const allCities = await cityDirectory.findAll();

		const cities = allCities.toSorted((left, right) => {
			return compareCitiesByName(left, right);
		});

		const cityCodes = cities.map((city) => {
			return city.code;
		});

		const [
			ageByCode,
			aircraftNoiseByCode,
			airQualityByCode,
			broadbandByCode,
			buildingPermitsByCode,
			climateByCode,
			commutingByCode,
			crimeByCode,
			developmentTaxByCode,
			educationByCode,
			employmentByCode,
			energyPerformanceByCode,
			housingStockByCode,
			housingZoneByCode,
			incomeByCode,
			landCoverByCode,
			landSalesByCode,
			localServicesByCode,
			localTaxRatesByCode,
			medicalAccessByCode,
			municipalFinancesByCode,
			naturalRisksByCode,
			planningDocumentByCode,
			populationHistoryByCode,
			presidentialElectionByCode,
			realEstatePricesByCode,
			rentsByCode,
			schoolOfferByCode,
			transportByCode,
		] = await Promise.all([
			lookups.ageStructure.findByCityCodes(cityCodes),
			lookups.aircraftNoise.findByCityCodes(cityCodes),
			lookups.airQuality.findByCityCodes(cityCodes),
			lookups.broadbandCoverage.findByCityCodes(cityCodes),
			lookups.buildingPermits.findByCityCodes(cityCodes),
			lookups.climate.findByCityCodes(cityCodes),
			lookups.commuting.findByCityCodes(cityCodes),
			lookups.crimeStatistics.findByCityCodes(cityCodes),
			lookups.developmentTax.findByCityCodes(cityCodes),
			lookups.educationStatistics.findByCityCodes(cityCodes),
			lookups.employmentStatistics.findByCityCodes(cityCodes),
			lookups.energyPerformance.findByCityCodes(cityCodes),
			lookups.housingStock.findByCityCodes(cityCodes),
			lookups.housingZoning.findByCityCodes(cityCodes),
			lookups.incomeStatistics.findByCityCodes(cityCodes),
			lookups.landCover.findByCityCodes(cityCodes),
			lookups.landSales.findByCityCodes(cityCodes),
			lookups.localServices.findByCityCodes(cityCodes),
			lookups.localTaxRates.findByCityCodes(cityCodes),
			lookups.medicalAccess.findByCityCodes(cityCodes),
			lookups.municipalFinances.findByCityCodes(cityCodes),
			lookups.naturalRisks.findByCityCodes(cityCodes),
			lookups.planningDocument.findByCityCodes(cityCodes),
			lookups.populationHistory.findByCityCodes(cityCodes),
			lookups.presidentialElection.findByCityCodes(cityCodes),
			lookups.realEstatePrices.findByCityCodes(cityCodes),
			lookups.rents.findByCityCodes(cityCodes),
			lookups.schoolOffer.findByCityCodes(cityCodes),
			lookups.transport.findByCityCodes(cityCodes),
		]);

		const profiles = cities.map((city): Omit<CityProfileOutput, "benchmark"> => {
			const landSales = landSalesByCode.get(city.code);
			const populationHistory = populationHistoryByCode.get(city.code);
			const realEstate = realEstatePricesByCode.get(city.code);
			const rents = rentsByCode.get(city.code);

			return Object.assign(summarizeCity(city), {
				age: toAgeOutput(ageByCode.get(city.code)),
				aircraftNoise: toAircraftNoiseOutput(aircraftNoiseByCode.get(city.code)),
				airQuality: toAirQualityOutput(airQualityByCode.get(city.code)),
				areaKm2: city.areaKm2,
				broadband: toBroadbandOutput(broadbandByCode.get(city.code)),
				buildingPermits: toBuildingPermitsOutput(
					buildingPermitsByCode.get(city.code),
					housingStockByCode.get(city.code),
				),
				center: city.center,
				climate: climateByCode.get(city.code),
				commuting: toCommutingOutput(commutingByCode.get(city.code)),
				crime: crimeByCode.get(city.code),
				density: getPopulationDensity(city),
				developmentTax: toDevelopmentTaxOutput(developmentTaxByCode.get(city.code), city),
				education: toEducationOutput(educationByCode.get(city.code)),
				employment: toEmploymentOutput(employmentByCode.get(city.code)),
				energyPerformance: toEnergyPerformanceOutput(
					energyPerformanceByCode.get(city.code),
				),
				housing: toHousingOutput(housingStockByCode.get(city.code)),
				housingZone: housingZoneByCode.get(city.code),
				income: incomeByCode.get(city.code),
				intercommunality: city.intercommunality,
				landCover: toLandCoverOutput(landCoverByCode.get(city.code)),
				landPrices: landSales === undefined ? undefined : summarizeLandSales(landSales),
				localServices: localServicesByCode.get(city.code),
				localTaxes: toLocalTaxesOutput(localTaxRatesByCode.get(city.code)),
				medicalAccess: toMedicalAccessOutput(medicalAccessByCode.get(city.code)),
				municipalFinances: toMunicipalFinancesOutput(
					municipalFinancesByCode.get(city.code),
				),
				naturalRisks: naturalRisksByCode.get(city.code),
				planningDocument: planningDocumentByCode.get(city.code),
				populationTrend:
					populationHistory === undefined
						? undefined
						: getPopulationTrend(populationHistory),
				presidentialElection: presidentialElectionByCode.get(city.code),
				realEstate,
				region: city.region,
				rents:
					rents === undefined
						? undefined
						: {
								...rents,
								grossYield:
									realEstate === undefined
										? undefined
										: getGrossYield(rents, realEstate),
							},
				schools: schoolOfferByCode.get(city.code),
				transport: transportByCode.get(city.code),
			});
		});

		const benchmarks = benchmarkCities(
			profiles.map((profile) => {
				return toScoreInput(profile);
			}),
		);

		return profiles.map((profile) => {
			return Object.assign(profile, {
				benchmark: benchmarks.get(profile.code) ?? {
					burglaryComparison: undefined,
					scores: {
						buyer: { coverage: undefined, score: undefined },
						investor: { coverage: undefined, score: undefined },
						tenant: { coverage: undefined, score: undefined },
					},
					taxComparison: undefined,
				},
			});
		});
	}
}

const toFibreMeasurement = (broadband: BroadbandOutput | undefined) => {
	return broadband?.fibreCoverageShare === undefined
		? undefined
		: {
				value: broadband.fibreCoverageShare,
				year: Math.trunc(Number(broadband.date.slice(0, 4))),
			};
};

const toUnemploymentMeasurement = (employment: EmploymentOutput | undefined) => {
	return employment === undefined
		? undefined
		: { value: employment.unemploymentRate, year: employment.year };
};

const HOUSING_ZONE_TENSION = { A: 3, Abis: 4, B1: 2, B2: 1, C: 0 } as const;

/**
 * @param prices - Real estate prices of the commune.
 * @returns The median price per square meter of its markets, weighted by their number of sales.
 */
const toPriceMeasurement = (prices: RealEstateOutput | undefined) => {
	const markets = [prices?.apartments, prices?.houses].filter((market) => {
		return market !== undefined;
	});

	if (prices === undefined || markets.length === 0) {
		return undefined;
	}

	const weights = markets.map(({ salesCount }) => {
		return Math.max(salesCount ?? 1, 1);
	});

	const totalWeight = weights.reduce((total, weight) => {
		return total + weight;
	}, 0);

	const value = markets.reduce((total, { medianPricePerSquareMeter }, index) => {
		return total + (medianPricePerSquareMeter * (weights[index] ?? 1)) / totalWeight;
	}, 0);

	return { value, year: prices.year };
};

/**
 * @param rents - Asking rents of the commune.
 * @returns The apartment rent per square meter, the usual rental market, or the house rent without.
 */
const toRentMeasurement = (rents: RentsOutput | undefined) => {
	const market = rents?.apartments ?? rents?.houses;

	return rents === undefined || market === undefined
		? undefined
		: { value: market.rentPerSquareMeter, year: rents.year };
};

/**
 * @param profile - Profile of the commune.
 * @returns The gross yield, dated like the sale prices it is computed from.
 */
const toGrossYieldMeasurement = (profile: Pick<CityProfileOutput, "realEstate" | "rents">) => {
	return profile.rents?.grossYield === undefined || profile.realEstate === undefined
		? undefined
		: { value: profile.rents.grossYield, year: profile.realEstate.year };
};

const CLAY_EXPOSURE_LEVEL = { high: 3, low: 1, medium: 2, none: 0 } as const;

/**
 * @param risks - Natural risks of the commune.
 * @returns Seismic zone (1 to 5) and clay exposure (none to high), each scaled from 0 to 1 then
 *   summed.
 */
const toHazardMeasurement = (risks: NaturalRisksOutput | undefined) => {
	if (risks?.seismicZone === undefined || risks.clayShrinkSwellExposure === undefined) {
		return undefined;
	}

	return {
		value: (risks.seismicZone - 1) / 4 + CLAY_EXPOSURE_LEVEL[risks.clayShrinkSwellExposure] / 3,
		year: 0,
	};
};

const toFacilityMeasurements = (profile: Omit<CityProfileOutput, "benchmark">) => {
	const { facilityCounts, year } = profile.localServices ?? {};

	const perTenThousand = (value: number | undefined, valueYear: number | undefined) => {
		return value === undefined || valueYear === undefined || profile.population <= 0
			? undefined
			: { value: (value * 10_000) / profile.population, year: valueYear };
	};

	const schoolCount =
		profile.schools === undefined
			? undefined
			: profile.schools.primarySchools +
				profile.schools.middleSchools +
				profile.schools.highSchools;

	return {
		childcare: perTenThousand(facilityCounts?.childcare, year),
		dentists: perTenThousand(facilityCounts?.dentist, year),
		doctors: perTenThousand(facilityCounts?.generalPractitioner, year),
		pharmacies: perTenThousand(facilityCounts?.pharmacy, year),
		// The school directory has no reference year: all communes share the same group.
		schools: perTenThousand(schoolCount, 0),
		stations: perTenThousand(facilityCounts?.trainStation, year),
		supermarkets: perTenThousand(facilityCounts?.supermarket, year),
	};
};

/*
 * The police statistics hide the counts of 1 to 4 offences in small communes, yet publish the exact
 * zeros: below this size, every published rate is 0. Such rates say nothing and would drag the
 * national median down to 0, so only larger communes take part in the comparison and the score.
 */
const MIN_POPULATION_FOR_BURGLARY_RATE = 2000;

const toBurglaryMeasurement = (profile: Omit<CityProfileOutput, "benchmark">) => {
	const burglary = profile.crime?.offences.find((offence) => {
		return offence.label === "Cambriolages de logement";
	});

	return burglary?.ratePerThousand === undefined ||
		profile.crime === undefined ||
		profile.population < MIN_POPULATION_FOR_BURGLARY_RATE
		? undefined
		: { value: burglary.ratePerThousand, year: profile.crime.year };
};

/*
 * A thin overlap with a plan (a corner of a large commune) does not make it a noisy place.
 */
const MIN_EXPOSED_AREA_PERCENTAGE = 2;

/*
 * The plans cover metropolitan France only: a metropolitan commune without plan is not known to be
 * exposed (level 0), whereas an overseas commune is simply not covered.
 */
const toAircraftNoiseMeasurement = (profile: Pick<CityProfileOutput, "aircraftNoise" | "code">) => {
	if (profile.code.startsWith("97") || profile.code.startsWith("98")) {
		return undefined;
	}

	const { aircraftNoise } = profile;

	return {
		value:
			aircraftNoise === undefined ||
			aircraftNoise.exposedAreaPercentage < MIN_EXPOSED_AREA_PERCENTAGE
				? 0
				: aircraftNoise.level,
		year: 0,
	};
};

const toAircraftNoiseOutput = (
	noise: AircraftNoise | undefined,
): AircraftNoiseOutput | undefined => {
	return noise === undefined ? undefined : { ...noise, level: getAircraftNoiseLevel(noise) };
};

const toLivingConditionMeasurements = (profile: Omit<CityProfileOutput, "benchmark">) => {
	const { buildingPermits, climate, commuting, landCover, medicalAccess } = profile;

	return {
		aircraftNoise: toAircraftNoiseMeasurement(profile),
		carShare: toMeasurement(commuting?.carShare, commuting?.year),
		debtYears: toDebtMeasurement(profile.municipalFinances),
		greenShare: toMeasurement(
			landCover === undefined ? undefined : landCover.naturalShare + landCover.waterShare,
			landCover?.year,
		),
		hotDays: toClimateMeasurement(climate, climate?.hotDaysPerYear),
		medicalAccess: toMeasurement(medicalAccess?.apl, medicalAccess?.year),
		newHomes: toMeasurement(buildingPermits?.perThousandDwellings, buildingPermits?.toYear),
		sunshine: toClimateMeasurement(climate, climate?.sunshineHoursPerYear),
		thermalSieve: toThermalSieveMeasurement(profile.energyPerformance),
	};
};

const toScoreInput = (profile: Omit<CityProfileOutput, "benchmark">): ScoreInput => {
	return {
		...toFacilityMeasurements(profile),
		...toLivingConditionMeasurements(profile),
		burglary: toBurglaryMeasurement(profile),
		code: profile.code,
		disasters:
			profile.naturalRisks?.naturalDisasterCount === undefined
				? undefined
				: { value: profile.naturalRisks.naturalDisasterCount, year: 0 },
		fibre: toFibreMeasurement(profile.broadband),
		grossYield: toGrossYieldMeasurement(profile),
		hazards: toHazardMeasurement(profile.naturalRisks),
		income:
			profile.income?.medianLivingStandard === undefined
				? undefined
				: { value: profile.income.medianLivingStandard, year: profile.income.year },
		population: profile.population,
		populationTrend:
			profile.populationTrend === undefined
				? undefined
				: { value: profile.populationTrend.annualChangeRate, year: 0 },
		poverty:
			profile.income?.povertyRate === undefined
				? undefined
				: { value: profile.income.povertyRate, year: profile.income.year },
		price: toPriceMeasurement(profile.realEstate),
		rent: toRentMeasurement(profile.rents),
		socialHousing:
			profile.housing?.socialRentalShare === undefined
				? undefined
				: { value: profile.housing.socialRentalShare, year: profile.housing.year },
		tax:
			profile.localTaxes?.developedLandRate === undefined
				? undefined
				: { value: profile.localTaxes.developedLandRate, year: profile.localTaxes.year },
		tension:
			profile.housingZone === undefined
				? undefined
				: { value: HOUSING_ZONE_TENSION[profile.housingZone], year: 0 },
		unemployment: toUnemploymentMeasurement(profile.employment),
		vacancy:
			profile.housing?.vacancyShare === undefined
				? undefined
				: { value: profile.housing.vacancyShare, year: profile.housing.year },
	};
};

const toLocalTaxesOutput = (rates: LocalTaxRates | undefined): LocalTaxesOutput | undefined => {
	if (rates === undefined) {
		return undefined;
	}

	return {
		developedLandBreakdown: getDevelopedLandBreakdown(rates),
		developedLandRate: rates.developedLand,
		estimate: {
			rentalValue: REFERENCE_RENTAL_VALUE,
			...estimatePropertyTaxBill(rates, REFERENCE_RENTAL_VALUE),
		},
		secondaryHousingRate: rates.secondaryHousing,
		undevelopedLandRate: rates.undevelopedLand,
		wasteCollectionRate: rates.wasteCollection,
		year: rates.year,
	};
};

const toAgeOutput = (structure: AgeStructure | undefined): AgeOutput | undefined => {
	const profile = structure === undefined ? undefined : getAgeProfile(structure);

	return structure === undefined || profile === undefined
		? undefined
		: { ...profile, year: structure.year };
};

const toEducationOutput = (
	statistics: EducationStatistics | undefined,
): EducationOutput | undefined => {
	const shares = statistics === undefined ? undefined : getEducationShares(statistics);

	if (statistics === undefined || shares === undefined) {
		return undefined;
	}

	return {
		baccalaureateShare: shares.baccalaureate,
		higherEducationShare: shares.higherEducation,
		noDiplomaShare: shares.noDiploma,
		secondaryShare: shares.secondary,
		year: statistics.year,
	};
};

const toEmploymentOutput = (
	statistics: EmploymentStatistics | undefined,
): EmploymentOutput | undefined => {
	const unemploymentRate = statistics === undefined ? undefined : getUnemploymentRate(statistics);

	if (statistics === undefined || unemploymentRate === undefined) {
		return undefined;
	}

	return { unemploymentRate, year: statistics.year };
};

const ILE_DE_FRANCE_REGION_CODE = "11";

const toDevelopmentTaxOutput = (
	tax: DevelopmentTax | undefined,
	city: City,
): DevelopmentTaxOutput | undefined => {
	if (tax === undefined) {
		return undefined;
	}

	return {
		baseRate: tax.baseRate,
		estimate:
			tax.baseRate === undefined
				? undefined
				: {
						amount: estimateDevelopmentTax({
							floorArea: REFERENCE_FLOOR_AREA,
							isIleDeFrance: city.region?.code === ILE_DE_FRANCE_REGION_CODE,
							rate: tax.baseRate,
						}),
						floorArea: REFERENCE_FLOOR_AREA,
					},
		maxSectorRate: tax.maxSectorRate,
		year: tax.year,
	};
};

const toBroadbandOutput = (
	coverage: BroadbandCoverage | undefined,
): BroadbandOutput | undefined => {
	if (coverage === undefined) {
		return undefined;
	}

	return {
		date: coverage.date,
		fibreCoverageShare: getFibreCoverageShare(coverage),
		premises: coverage.premises,
	};
};

const toHousingOutput = (stock: HousingStock | undefined): HousingOutput | undefined => {
	if (stock === undefined) {
		return undefined;
	}

	return { dwellings: stock.dwellings, ...getHousingShares(stock), year: stock.year };
};

const toMeasurement = (value: number | undefined, year: number | undefined) => {
	return value === undefined || year === undefined ? undefined : { value, year };
};

/*
 * Climate comes from the nearest weather station, not the commune: far away, it says nothing about
 * the commune, so such communes are left out of the comparison.
 */
const MAX_CLIMATE_STATION_DISTANCE_KM = 25;

const toClimateMeasurement = (climate: Climate | undefined, value: number | undefined) => {
	return climate === undefined || climate.stationDistanceKm > MAX_CLIMATE_STATION_DISTANCE_KM
		? undefined
		: toMeasurement(value, 0);
};

/*
 * A commune that cannot repay its debt from its savings is worse than any finite repayment period:
 * rank it after the worst finite value.
 */
const UNREPAYABLE_DEBT_YEARS = 100;

const toDebtMeasurement = (finances: MunicipalFinancesOutput | undefined) => {
	return finances === undefined
		? undefined
		: {
				value: finances.debtRepaymentYears ?? UNREPAYABLE_DEBT_YEARS,
				year: finances.year,
			};
};

/*
 * The diagnostics concern homes that were sold or rented: with only a handful of them, the share of
 * thermal sieves is noise.
 */
const MIN_DIAGNOSTICS_FOR_THERMAL_SIEVE_SHARE = 30;

const toThermalSieveMeasurement = (performance: EnergyPerformanceOutput | undefined) => {
	return performance === undefined ||
		performance.diagnosticCount < MIN_DIAGNOSTICS_FOR_THERMAL_SIEVE_SHARE
		? undefined
		: toMeasurement(performance.thermalSieveShare, performance.year);
};

const toAirQualityOutput = (airQuality: AirQuality | undefined): AirQualityOutput | undefined => {
	return airQuality === undefined
		? undefined
		: {
				badDaysShare: getBadAirDaysShare(airQuality),
				goodDaysShare: getGoodAirDaysShare(airQuality),
				meanIndex: airQuality.meanIndex,
				observedDays: airQuality.observedDays,
				year: airQuality.year,
			};
};

const toBuildingPermitsOutput = (
	permits: BuildingPermits | undefined,
	housingStock: HousingStock | undefined,
): BuildingPermitsOutput | undefined => {
	const averagePerYear =
		permits === undefined ? undefined : getAverageAuthorisedDwellings(permits);

	const first = permits?.years.at(0);
	const last = permits?.years.at(-1);

	if (
		permits === undefined ||
		averagePerYear === undefined ||
		first === undefined ||
		last === undefined
	) {
		return undefined;
	}

	return {
		averagePerYear,
		fromYear: first.year,
		perThousandDwellings:
			housingStock === undefined
				? undefined
				: getAuthorisedDwellingsPerThousand(permits, housingStock.dwellings),
		toYear: last.year,
	};
};

const toCommutingOutput = (commuting: Commuting | undefined): CommutingOutput | undefined => {
	return commuting === undefined
		? undefined
		: {
				activeModesShare: getActiveModesShare(commuting),
				carShare: getCarShare(commuting),
				employedResidents: commuting.employedResidents,
				localWorkShare: getLocalWorkShare(commuting),
				publicTransportShare: getPublicTransportShare(commuting),
				year: commuting.year,
			};
};

const toEnergyPerformanceOutput = (
	performance: EnergyPerformance | undefined,
): EnergyPerformanceOutput | undefined => {
	return performance === undefined
		? undefined
		: {
				diagnosticCount: getDiagnosticCount(performance),
				dwellingsByClass: performance.dwellingsByClass,
				thermalSieveShare: getThermalSieveShare(performance),
				year: performance.year,
			};
};

const toLandCoverOutput = (landCover: LandCover | undefined): LandCoverOutput | undefined => {
	const shares = landCover === undefined ? undefined : getLandUseShares(landCover);

	if (landCover === undefined || shares === undefined) {
		return undefined;
	}

	return {
		agriculturalShare: shares.agricultural,
		artificialisedShare: shares.artificialised,
		consumedHectares: landCover.consumption?.hectares,
		consumedShare: getConsumedShare(landCover),
		consumptionPeriod:
			landCover.consumption === undefined
				? undefined
				: {
						firstYear: landCover.consumption.firstYear,
						lastYear: landCover.consumption.lastYear,
					},
		naturalShare: shares.natural,
		waterShare: shares.water,
		year: landCover.year,
	};
};

const toMedicalAccessOutput = (
	access: MedicalAccess | undefined,
): MedicalAccessOutput | undefined => {
	return access === undefined ? undefined : { ...access, isDesert: isMedicalDesert(access) };
};

const toMunicipalFinancesOutput = (
	finances: MunicipalFinances | undefined,
): MunicipalFinancesOutput | undefined => {
	return finances === undefined
		? undefined
		: { ...finances, debtRepaymentYears: getDebtRepaymentYears(finances) };
};
