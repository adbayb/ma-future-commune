import { AdemeEnergyPerformanceAdapter } from "../adapters/ademe/ademe-energy-performance-adapter";
import { ArcepBroadbandCoverageAdapter } from "../adapters/arcep/arcep-broadband-coverage-adapter";
import { AtmoFranceAirQualityAdapter } from "../adapters/atmo-france/atmo-france-air-quality-adapter";
import { CeremaDv3fRealEstatePricesAdapter } from "../adapters/cerema-dv3f/cerema-dv3f-real-estate-prices-adapter";
import { DataEconomieGouvDevelopmentTaxAdapter } from "../adapters/data-economie-gouv/data-economie-gouv-development-tax-adapter";
import { DataEconomieGouvLocalTaxRatesAdapter } from "../adapters/data-economie-gouv/data-economie-gouv-local-tax-rates-adapter";
import { DataEconomieGouvMunicipalFinancesAdapter } from "../adapters/data-economie-gouv/data-economie-gouv-municipal-finances-adapter";
import { DataEducationGouvSchoolOfferAdapter } from "../adapters/data-education-gouv/data-education-gouv-school-offer-adapter";
import { DataGouvCrimeStatisticsAdapter } from "../adapters/data-gouv-tabular/data-gouv-crime-statistics-adapter";
import { DataGouvHousingZoningAdapter } from "../adapters/data-gouv-tabular/data-gouv-housing-zoning-adapter";
import { DataGouvRentsAdapter } from "../adapters/data-gouv-tabular/data-gouv-rents-adapter";
import { DgacPebAircraftNoiseAdapter } from "../adapters/dgac-peb/dgac-peb-aircraft-noise-adapter";
import { DreesMedicalAccessAdapter } from "../adapters/drees/drees-medical-access-adapter";
import { FakeCityDataLookupAdapter } from "../adapters/fake/fake-city-data-lookup-adapter";
import { FakeCityDirectoryAdapter } from "../adapters/fake/fake-city-directory-adapter";
import { SAMPLE_AIR_QUALITY } from "../adapters/fake/sample-air-quality";
import { SAMPLE_AIRCRAFT_NOISE } from "../adapters/fake/sample-aircraft-noise";
import { SAMPLE_BUILDING_PERMITS } from "../adapters/fake/sample-building-permits";
import { SAMPLE_CLIMATE } from "../adapters/fake/sample-climate";
import { SAMPLE_COMMUTING } from "../adapters/fake/sample-commuting";
import { SAMPLE_ENERGY_PERFORMANCE } from "../adapters/fake/sample-energy-performance";
import { SAMPLE_LAND_COVER } from "../adapters/fake/sample-land-cover";
import { SAMPLE_MEDICAL_ACCESS } from "../adapters/fake/sample-medical-access";
import { SAMPLE_MUNICIPAL_FINANCES } from "../adapters/fake/sample-municipal-finances";
import { SAMPLE_PRESIDENTIAL_ELECTION } from "../adapters/fake/sample-presidential-election";
import {
	SAMPLE_AGE_STRUCTURE,
	SAMPLE_BROADBAND_COVERAGE,
	SAMPLE_CRIME_STATISTICS,
	SAMPLE_DEVELOPMENT_TAX,
	SAMPLE_EDUCATION_STATISTICS,
	SAMPLE_EMPLOYMENT_STATISTICS,
	SAMPLE_HOUSING_STOCK,
	SAMPLE_HOUSING_ZONES,
	SAMPLE_INCOME_STATISTICS,
	SAMPLE_LAND_SALES,
	SAMPLE_LOCAL_SERVICES,
	SAMPLE_LOCAL_TAX_RATES,
	SAMPLE_NATURAL_RISKS,
	SAMPLE_PLANNING_DOCUMENTS,
	SAMPLE_POPULATION_HISTORY,
	SAMPLE_REAL_ESTATE_PRICES,
	SAMPLE_RENTS,
	SAMPLE_SCHOOL_OFFER,
	SAMPLE_TRANSPORT,
} from "../adapters/fake/samples";
import { GeoApiGouvCityDirectoryAdapter } from "../adapters/geo-api-gouv/geo-api-gouv-city-directory-adapter";
import { GeoDvfLandSalesAdapter } from "../adapters/geo-dvf/geo-dvf-land-sales-adapter";
import { GeoportailUrbanismePlanningDocumentAdapter } from "../adapters/geoportail-urbanisme/geoportail-urbanisme-planning-document-adapter";
import { GeorisquesNaturalRisksAdapter } from "../adapters/georisques/georisques-natural-risks-adapter";
import {
	createBytesClient,
	createCachedJsonClient,
	createJsonClient,
	createTextClient,
} from "../adapters/http";
import type { HttpClientOptions } from "../adapters/http";
import { IleDeFranceMobilitesTransportAdapter } from "../adapters/ile-de-france-mobilites/ile-de-france-mobilites-transport-adapter";
import { createMelodiFileSource } from "../adapters/insee-melodi/create-melodi-file-source";
import { InseeMelodiAgeStructureAdapter } from "../adapters/insee-melodi/insee-melodi-age-structure-adapter";
import { InseeMelodiCommutingAdapter } from "../adapters/insee-melodi/insee-melodi-commuting-adapter";
import { InseeMelodiEducationStatisticsAdapter } from "../adapters/insee-melodi/insee-melodi-education-statistics-adapter";
import { InseeMelodiEmploymentStatisticsAdapter } from "../adapters/insee-melodi/insee-melodi-employment-statistics-adapter";
import { InseeMelodiHousingStockAdapter } from "../adapters/insee-melodi/insee-melodi-housing-stock-adapter";
import { InseeMelodiIncomeStatisticsAdapter } from "../adapters/insee-melodi/insee-melodi-income-statistics-adapter";
import { InseeMelodiLocalServicesAdapter } from "../adapters/insee-melodi/insee-melodi-local-services-adapter";
import { InseeMelodiPopulationHistoryAdapter } from "../adapters/insee-melodi/insee-melodi-population-history-adapter";
import { MeteoFranceClimateAdapter } from "../adapters/meteo-france/meteo-france-climate-adapter";
import { MinistereInterieurPresidentialElectionAdapter } from "../adapters/ministere-interieur/ministere-interieur-presidential-election-adapter";
import { OfbCeremaLandCoverAdapter } from "../adapters/ofb-cerema/ofb-cerema-land-cover-adapter";
import { SdesBuildingPermitsAdapter } from "../adapters/sdes-sitadel/sdes-building-permits-adapter";
import { SncfTransportAdapter } from "../adapters/sncf/sncf-transport-adapter";
import type { GetCityProfiles } from "../hexagon";

type GetCityProfilesDependencies = ConstructorParameters<typeof GetCityProfiles>[0];

// Building-land sales are scarce: three years of transfers give more reliable medians.
const LAND_SALES_YEAR_COUNT = 3;

export const createFakeAdapters = (): GetCityProfilesDependencies => {
	return {
		ageStructure: new FakeCityDataLookupAdapter(SAMPLE_AGE_STRUCTURE),
		aircraftNoise: new FakeCityDataLookupAdapter(SAMPLE_AIRCRAFT_NOISE),
		airQuality: new FakeCityDataLookupAdapter(SAMPLE_AIR_QUALITY),
		broadbandCoverage: new FakeCityDataLookupAdapter(SAMPLE_BROADBAND_COVERAGE),
		buildingPermits: new FakeCityDataLookupAdapter(SAMPLE_BUILDING_PERMITS),
		cityDirectory: new FakeCityDirectoryAdapter(),
		climate: new FakeCityDataLookupAdapter(SAMPLE_CLIMATE),
		commuting: new FakeCityDataLookupAdapter(SAMPLE_COMMUTING),
		crimeStatistics: new FakeCityDataLookupAdapter(SAMPLE_CRIME_STATISTICS),
		developmentTax: new FakeCityDataLookupAdapter(SAMPLE_DEVELOPMENT_TAX),
		educationStatistics: new FakeCityDataLookupAdapter(SAMPLE_EDUCATION_STATISTICS),
		employmentStatistics: new FakeCityDataLookupAdapter(SAMPLE_EMPLOYMENT_STATISTICS),
		energyPerformance: new FakeCityDataLookupAdapter(SAMPLE_ENERGY_PERFORMANCE),
		housingStock: new FakeCityDataLookupAdapter(SAMPLE_HOUSING_STOCK),
		housingZoning: new FakeCityDataLookupAdapter(SAMPLE_HOUSING_ZONES),
		incomeStatistics: new FakeCityDataLookupAdapter(SAMPLE_INCOME_STATISTICS),
		landCover: new FakeCityDataLookupAdapter(SAMPLE_LAND_COVER),
		landSales: new FakeCityDataLookupAdapter(SAMPLE_LAND_SALES),
		localServices: new FakeCityDataLookupAdapter(SAMPLE_LOCAL_SERVICES),
		localTaxRates: new FakeCityDataLookupAdapter(SAMPLE_LOCAL_TAX_RATES),
		medicalAccess: new FakeCityDataLookupAdapter(SAMPLE_MEDICAL_ACCESS),
		municipalFinances: new FakeCityDataLookupAdapter(SAMPLE_MUNICIPAL_FINANCES),
		naturalRisks: new FakeCityDataLookupAdapter(SAMPLE_NATURAL_RISKS),
		planningDocument: new FakeCityDataLookupAdapter(SAMPLE_PLANNING_DOCUMENTS),
		populationHistory: new FakeCityDataLookupAdapter(SAMPLE_POPULATION_HISTORY),
		presidentialElection: new FakeCityDataLookupAdapter(SAMPLE_PRESIDENTIAL_ELECTION),
		realEstatePrices: new FakeCityDataLookupAdapter(SAMPLE_REAL_ESTATE_PRICES),
		rents: new FakeCityDataLookupAdapter(SAMPLE_RENTS),
		schoolOffer: new FakeCityDataLookupAdapter(SAMPLE_SCHOOL_OFFER),
		transport: new FakeCityDataLookupAdapter(SAMPLE_TRANSPORT),
	};
};

export const createRealAdapters = (jsonCacheDirectory?: string): GetCityProfilesDependencies => {
	const jsonClient = (options: HttpClientOptions) => {
		const client = createJsonClient(options);

		return jsonCacheDirectory === undefined
			? client
			: createCachedJsonClient(client, jsonCacheDirectory);
	};

	/*
	 * One client per host, sized to each API's documented or observed rate limit.
	 * National archives: a dozen downloads instead of thousands of rate-limited API pages.
	 */
	const inseeMelodi = createMelodiFileSource({
		getBytes: createBytesClient({ concurrency: 2, timeoutMs: 600_000 }),
		getJson: jsonClient({ concurrency: 1, minIntervalMs: 2100 }),
	});

	const geoApi = jsonClient({ concurrency: 2 });
	const dataEconomie = jsonClient({ concurrency: 2 });
	const dataGouvTabular = jsonClient({ concurrency: 2 });
	const currentYear = new Date().getFullYear();

	const regionalTransport = new IleDeFranceMobilitesTransportAdapter({
		getGeoJson: geoApi,
		getTransportJson: jsonClient({ concurrency: 2, timeoutMs: 120_000 }),
	});

	const nationalTransport = new SncfTransportAdapter({
		getBytes: createBytesClient({ timeoutMs: 120_000 }),
		getJson: jsonClient({ timeoutMs: 120_000 }),
		today: new Date().toISOString().slice(0, 10),
	});

	return {
		ageStructure: new InseeMelodiAgeStructureAdapter(inseeMelodi),
		aircraftNoise: new DgacPebAircraftNoiseAdapter(jsonClient({ timeoutMs: 120_000 })),
		airQuality: new AtmoFranceAirQualityAdapter(
			createTextClient({ retries: 5, timeoutMs: 600_000 }),
		),
		broadbandCoverage: new ArcepBroadbandCoverageAdapter(
			createTextClient({ timeoutMs: 120_000 }),
		),
		buildingPermits: new SdesBuildingPermitsAdapter(
			createTextClient({ concurrency: 1, timeoutMs: 600_000 }),
		),
		cityDirectory: new GeoApiGouvCityDirectoryAdapter({ getJson: geoApi }),
		climate: new MeteoFranceClimateAdapter({
			getJson: jsonClient({ timeoutMs: 120_000 }),
			getText: createTextClient({ concurrency: 8 }),
		}),
		commuting: new InseeMelodiCommutingAdapter(inseeMelodi),
		crimeStatistics: new DataGouvCrimeStatisticsAdapter(dataGouvTabular),
		developmentTax: new DataEconomieGouvDevelopmentTaxAdapter(
			dataEconomie,
			new Date().toISOString().slice(0, 10),
		),
		educationStatistics: new InseeMelodiEducationStatisticsAdapter(inseeMelodi),
		employmentStatistics: new InseeMelodiEmploymentStatisticsAdapter(inseeMelodi),
		energyPerformance: new AdemeEnergyPerformanceAdapter(jsonClient({ concurrency: 4 })),
		housingStock: new InseeMelodiHousingStockAdapter(inseeMelodi),
		housingZoning: new DataGouvHousingZoningAdapter(dataGouvTabular),
		incomeStatistics: new InseeMelodiIncomeStatisticsAdapter(inseeMelodi),
		landCover: new OfbCeremaLandCoverAdapter(
			createTextClient({ retries: 5, timeoutMs: 600_000 }),
		),
		landSales: new GeoDvfLandSalesAdapter({
			getBytes: createBytesClient({ concurrency: 2, timeoutMs: 120_000 }),
			getText: createTextClient({ concurrency: 2 }),
			years: Array.from({ length: LAND_SALES_YEAR_COUNT }, (_, index) => {
				return currentYear - 1 - index;
			}),
		}),
		localServices: new InseeMelodiLocalServicesAdapter(inseeMelodi),
		localTaxRates: new DataEconomieGouvLocalTaxRatesAdapter(dataEconomie),
		medicalAccess: new DreesMedicalAccessAdapter({
			getBytes: createBytesClient({ timeoutMs: 120_000 }),
			getJson: jsonClient({ concurrency: 2 }),
		}),
		municipalFinances: new DataEconomieGouvMunicipalFinancesAdapter(
			dataEconomie,
			createTextClient({ timeoutMs: 120_000 }),
		),
		naturalRisks: new GeorisquesNaturalRisksAdapter(jsonClient({ concurrency: 8, retries: 5 })),
		planningDocument: new GeoportailUrbanismePlanningDocumentAdapter({
			getGeoJson: geoApi,
			getGpuJson: jsonClient({ concurrency: 4 }),
		}),
		populationHistory: new InseeMelodiPopulationHistoryAdapter(inseeMelodi),
		presidentialElection: new MinistereInterieurPresidentialElectionAdapter(
			createBytesClient({ concurrency: 2, retries: 3, timeoutMs: 120_000 }),
		),
		realEstatePrices: new CeremaDv3fRealEstatePricesAdapter(jsonClient({ concurrency: 4 })),
		rents: new DataGouvRentsAdapter(dataGouvTabular),
		schoolOffer: new DataEducationGouvSchoolOfferAdapter(jsonClient({ concurrency: 2 })),
		transport: {
			async findByCityCodes(cityCodes) {
				const [national, regional] = await Promise.all([
					nationalTransport.findByCityCodes(cityCodes),
					regionalTransport.findByCityCodes(cityCodes),
				]);

				return new Map([...national, ...regional]);
			},
		},
	};
};
