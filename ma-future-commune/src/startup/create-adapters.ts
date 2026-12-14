import { AdemeEnergyPerformanceAdapter } from "../adapters/ademe/ademe-energy-performance-adapter";
import { FakeEnergyPerformanceAdapter } from "../adapters/ademe/fake-energy-performance-adapter";
import { ArcepBroadbandCoverageAdapter } from "../adapters/arcep/arcep-broadband-coverage-adapter";
import { FakeBroadbandCoverageAdapter } from "../adapters/arcep/fake-broadband-coverage-adapter";
import { AtmoFranceAirQualityAdapter } from "../adapters/atmo-france/atmo-france-air-quality-adapter";
import { FakeAirQualityAdapter } from "../adapters/atmo-france/fake-air-quality-adapter";
import { CeremaDv3fRealEstatePricesAdapter } from "../adapters/cerema-dv3f/cerema-dv3f-real-estate-prices-adapter";
import { FakeRealEstatePricesAdapter } from "../adapters/cerema-dv3f/fake-real-estate-prices-adapter";
import { DataEconomieGouvDevelopmentTaxAdapter } from "../adapters/data-economie-gouv/data-economie-gouv-development-tax-adapter";
import { DataEconomieGouvLocalTaxRatesAdapter } from "../adapters/data-economie-gouv/data-economie-gouv-local-tax-rates-adapter";
import { DataEconomieGouvMunicipalFinancesAdapter } from "../adapters/data-economie-gouv/data-economie-gouv-municipal-finances-adapter";
import { FakeDevelopmentTaxAdapter } from "../adapters/data-economie-gouv/fake-development-tax-adapter";
import { FakeLocalTaxRatesAdapter } from "../adapters/data-economie-gouv/fake-local-tax-rates-adapter";
import { FakeMunicipalFinancesAdapter } from "../adapters/data-economie-gouv/fake-municipal-finances-adapter";
import { DataEducationGouvSchoolOfferAdapter } from "../adapters/data-education-gouv/data-education-gouv-school-offer-adapter";
import { FakeSchoolOfferAdapter } from "../adapters/data-education-gouv/fake-school-offer-adapter";
import { DataGouvCrimeStatisticsAdapter } from "../adapters/data-gouv-tabular/data-gouv-crime-statistics-adapter";
import { DataGouvHousingZoneAdapter } from "../adapters/data-gouv-tabular/data-gouv-housing-zone-adapter";
import { DataGouvRentsAdapter } from "../adapters/data-gouv-tabular/data-gouv-rents-adapter";
import { FakeCrimeStatisticsAdapter } from "../adapters/data-gouv-tabular/fake-crime-statistics-adapter";
import { FakeHousingZoneAdapter } from "../adapters/data-gouv-tabular/fake-housing-zone-adapter";
import { FakeRentsAdapter } from "../adapters/data-gouv-tabular/fake-rents-adapter";
import { DgacPebAircraftNoiseAdapter } from "../adapters/dgac-peb/dgac-peb-aircraft-noise-adapter";
import { FakeAircraftNoiseAdapter } from "../adapters/dgac-peb/fake-aircraft-noise-adapter";
import { DreesMedicalAccessAdapter } from "../adapters/drees/drees-medical-access-adapter";
import { FakeMedicalAccessAdapter } from "../adapters/drees/fake-medical-access-adapter";
import { FakeCityDirectoryAdapter } from "../adapters/geo-api-gouv/fake-city-directory-adapter";
import { GeoApiGouvCityDirectoryAdapter } from "../adapters/geo-api-gouv/geo-api-gouv-city-directory-adapter";
import { FakeLandSalesAdapter } from "../adapters/geo-dvf/fake-land-sales-adapter";
import { GeoDvfLandSalesAdapter } from "../adapters/geo-dvf/geo-dvf-land-sales-adapter";
import { FakePlanningDocumentAdapter } from "../adapters/geoportail-urbanisme/fake-planning-document-adapter";
import { GeoportailUrbanismePlanningDocumentAdapter } from "../adapters/geoportail-urbanisme/geoportail-urbanisme-planning-document-adapter";
import { FakeNaturalRisksAdapter } from "../adapters/georisques/fake-natural-risks-adapter";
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
import { FakeAgeStructureAdapter } from "../adapters/insee-melodi/fake-age-structure-adapter";
import { FakeCommutingAdapter } from "../adapters/insee-melodi/fake-commuting-adapter";
import { FakeEducationStatisticsAdapter } from "../adapters/insee-melodi/fake-education-statistics-adapter";
import { FakeEmploymentStatisticsAdapter } from "../adapters/insee-melodi/fake-employment-statistics-adapter";
import { FakeHousingStockAdapter } from "../adapters/insee-melodi/fake-housing-stock-adapter";
import { FakeIncomeStatisticsAdapter } from "../adapters/insee-melodi/fake-income-statistics-adapter";
import { FakeLocalServicesAdapter } from "../adapters/insee-melodi/fake-local-services-adapter";
import { FakePopulationHistoryAdapter } from "../adapters/insee-melodi/fake-population-history-adapter";
import { InseeMelodiAgeStructureAdapter } from "../adapters/insee-melodi/insee-melodi-age-structure-adapter";
import { InseeMelodiCommutingAdapter } from "../adapters/insee-melodi/insee-melodi-commuting-adapter";
import { InseeMelodiEducationStatisticsAdapter } from "../adapters/insee-melodi/insee-melodi-education-statistics-adapter";
import { InseeMelodiEmploymentStatisticsAdapter } from "../adapters/insee-melodi/insee-melodi-employment-statistics-adapter";
import { InseeMelodiHousingStockAdapter } from "../adapters/insee-melodi/insee-melodi-housing-stock-adapter";
import { InseeMelodiIncomeStatisticsAdapter } from "../adapters/insee-melodi/insee-melodi-income-statistics-adapter";
import { InseeMelodiLocalServicesAdapter } from "../adapters/insee-melodi/insee-melodi-local-services-adapter";
import { InseeMelodiPopulationHistoryAdapter } from "../adapters/insee-melodi/insee-melodi-population-history-adapter";
import { FakeClimateAdapter } from "../adapters/meteo-france/fake-climate-adapter";
import { MeteoFranceClimateAdapter } from "../adapters/meteo-france/meteo-france-climate-adapter";
import { FakePresidentialElectionAdapter } from "../adapters/ministere-interieur/fake-presidential-election-adapter";
import { MinistereInterieurPresidentialElectionAdapter } from "../adapters/ministere-interieur/ministere-interieur-presidential-election-adapter";
import { FakeLandCoverAdapter } from "../adapters/ofb-cerema/fake-land-cover-adapter";
import { OfbCeremaLandCoverAdapter } from "../adapters/ofb-cerema/ofb-cerema-land-cover-adapter";
import { FakeBuildingPermitsAdapter } from "../adapters/sdes-sitadel/fake-building-permits-adapter";
import { SdesBuildingPermitsAdapter } from "../adapters/sdes-sitadel/sdes-building-permits-adapter";
import { FakeTransportAdapter } from "../adapters/sncf/fake-transport-adapter";
import { SncfTransportAdapter } from "../adapters/sncf/sncf-transport-adapter";
import type { GetCityProfiles } from "../hexagon";

type GetCityProfilesDependencies = ConstructorParameters<typeof GetCityProfiles>[0];

// Building-land sales are scarce: three years of transfers give more reliable medians.
const LAND_SALES_YEAR_COUNT = 3;

export const createFakeAdapters = (): GetCityProfilesDependencies => {
	return {
		ageStructure: new FakeAgeStructureAdapter(),
		aircraftNoise: new FakeAircraftNoiseAdapter(),
		airQuality: new FakeAirQualityAdapter(),
		broadbandCoverage: new FakeBroadbandCoverageAdapter(),
		buildingPermits: new FakeBuildingPermitsAdapter(),
		cityDirectory: new FakeCityDirectoryAdapter(),
		climate: new FakeClimateAdapter(),
		commuting: new FakeCommutingAdapter(),
		crimeStatistics: new FakeCrimeStatisticsAdapter(),
		developmentTax: new FakeDevelopmentTaxAdapter(),
		educationStatistics: new FakeEducationStatisticsAdapter(),
		employmentStatistics: new FakeEmploymentStatisticsAdapter(),
		energyPerformance: new FakeEnergyPerformanceAdapter(),
		housingStock: new FakeHousingStockAdapter(),
		housingZoning: new FakeHousingZoneAdapter(),
		incomeStatistics: new FakeIncomeStatisticsAdapter(),
		landCover: new FakeLandCoverAdapter(),
		landSales: new FakeLandSalesAdapter(),
		localServices: new FakeLocalServicesAdapter(),
		localTaxRates: new FakeLocalTaxRatesAdapter(),
		medicalAccess: new FakeMedicalAccessAdapter(),
		municipalFinances: new FakeMunicipalFinancesAdapter(),
		naturalRisks: new FakeNaturalRisksAdapter(),
		planningDocument: new FakePlanningDocumentAdapter(),
		populationHistory: new FakePopulationHistoryAdapter(),
		presidentialElection: new FakePresidentialElectionAdapter(),
		realEstatePrices: new FakeRealEstatePricesAdapter(),
		rents: new FakeRentsAdapter(),
		schoolOffer: new FakeSchoolOfferAdapter(),
		transport: new FakeTransportAdapter(),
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
		housingZoning: new DataGouvHousingZoneAdapter(dataGouvTabular),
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
