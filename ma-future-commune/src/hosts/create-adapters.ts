import { AdemeEnergyPerformanceAdapter } from "../adapters/ademe/ademe-energy-performance";
import { FakeEnergyPerformanceAdapter } from "../adapters/ademe/fake-energy-performance";
import { ArcepBroadbandCoverageAdapter } from "../adapters/arcep/arcep-broadband-coverage";
import { FakeBroadbandCoverageAdapter } from "../adapters/arcep/fake-broadband-coverage";
import { AtmoFranceAirQualityAdapter } from "../adapters/atmo-france/atmo-france-air-quality";
import { FakeAirQualityAdapter } from "../adapters/atmo-france/fake-air-quality";
import { CeremaDv3fRealEstatePricesAdapter } from "../adapters/cerema-dv3f/cerema-dv3f-real-estate-prices";
import { FakeRealEstatePricesAdapter } from "../adapters/cerema-dv3f/fake-real-estate-prices";
import { DataEconomieGouvDevelopmentTaxAdapter } from "../adapters/data-economie-gouv/data-economie-gouv-development-tax";
import { DataEconomieGouvLocalTaxRatesAdapter } from "../adapters/data-economie-gouv/data-economie-gouv-local-tax-rates";
import { DataEconomieGouvMunicipalFinancesAdapter } from "../adapters/data-economie-gouv/data-economie-gouv-municipal-finances";
import { FakeDevelopmentTaxAdapter } from "../adapters/data-economie-gouv/fake-development-tax";
import { FakeLocalTaxRatesAdapter } from "../adapters/data-economie-gouv/fake-local-tax-rates";
import { FakeMunicipalFinancesAdapter } from "../adapters/data-economie-gouv/fake-municipal-finances";
import { DataEducationGouvSchoolOfferAdapter } from "../adapters/data-education-gouv/data-education-gouv-school-offer";
import { FakeSchoolOfferAdapter } from "../adapters/data-education-gouv/fake-school-offer";
import { DataGouvTabularCrimeStatisticsAdapter } from "../adapters/data-gouv-tabular/data-gouv-tabular-crime-statistics";
import { DataGouvTabularHousingZoneAdapter } from "../adapters/data-gouv-tabular/data-gouv-tabular-housing-zone";
import { DataGouvTabularRentsAdapter } from "../adapters/data-gouv-tabular/data-gouv-tabular-rents";
import { FakeCrimeStatisticsAdapter } from "../adapters/data-gouv-tabular/fake-crime-statistics";
import { FakeHousingZoneAdapter } from "../adapters/data-gouv-tabular/fake-housing-zone";
import { FakeRentsAdapter } from "../adapters/data-gouv-tabular/fake-rents";
import { DgacPebAircraftNoiseAdapter } from "../adapters/dgac-peb/dgac-peb-aircraft-noise";
import { FakeAircraftNoiseAdapter } from "../adapters/dgac-peb/fake-aircraft-noise";
import { DreesMedicalAccessAdapter } from "../adapters/drees/drees-medical-access";
import { FakeMedicalAccessAdapter } from "../adapters/drees/fake-medical-access";
import { FakeCityDirectoryAdapter } from "../adapters/geo-api-gouv/fake-city-directory";
import { GeoApiGouvCityDirectoryAdapter } from "../adapters/geo-api-gouv/geo-api-gouv-city-directory";
import { FakeLandSalesAdapter } from "../adapters/geo-dvf/fake-land-sales";
import { GeoDvfLandSalesAdapter } from "../adapters/geo-dvf/geo-dvf-land-sales";
import { FakePlanningDocumentAdapter } from "../adapters/geoportail-urbanisme/fake-planning-document";
import { GeoportailUrbanismePlanningDocumentAdapter } from "../adapters/geoportail-urbanisme/geoportail-urbanisme-planning-document";
import { FakeNaturalRisksAdapter } from "../adapters/georisques/fake-natural-risks";
import { GeorisquesNaturalRisksAdapter } from "../adapters/georisques/georisques-natural-risks";
import { createCachedJsonClient } from "../adapters/http/create-cached-json-client";
import {
	createBytesClient,
	createJsonClient,
	createTextClient,
} from "../adapters/http/http-client";
import { IleDeFranceMobilitesTransportAdapter } from "../adapters/ile-de-france-mobilites/ile-de-france-mobilites-transport";
import { createMelodiFileSource } from "../adapters/insee-melodi/create-melodi-file-source";
import { FakeAgeStructureAdapter } from "../adapters/insee-melodi/fake-age-structure";
import { FakeCommutingAdapter } from "../adapters/insee-melodi/fake-commuting";
import { FakeEducationStatisticsAdapter } from "../adapters/insee-melodi/fake-education-statistics";
import { FakeEmploymentStatisticsAdapter } from "../adapters/insee-melodi/fake-employment-statistics";
import { FakeHousingStockAdapter } from "../adapters/insee-melodi/fake-housing-stock";
import { FakeIncomeStatisticsAdapter } from "../adapters/insee-melodi/fake-income-statistics";
import { FakeLocalServicesAdapter } from "../adapters/insee-melodi/fake-local-services";
import { FakePopulationHistoryAdapter } from "../adapters/insee-melodi/fake-population-history";
import { InseeMelodiAgeStructureAdapter } from "../adapters/insee-melodi/insee-melodi-age-structure";
import { InseeMelodiCommutingAdapter } from "../adapters/insee-melodi/insee-melodi-commuting";
import { InseeMelodiEducationStatisticsAdapter } from "../adapters/insee-melodi/insee-melodi-education-statistics";
import { InseeMelodiEmploymentStatisticsAdapter } from "../adapters/insee-melodi/insee-melodi-employment-statistics";
import { InseeMelodiHousingStockAdapter } from "../adapters/insee-melodi/insee-melodi-housing-stock";
import { InseeMelodiIncomeStatisticsAdapter } from "../adapters/insee-melodi/insee-melodi-income-statistics";
import { InseeMelodiLocalServicesAdapter } from "../adapters/insee-melodi/insee-melodi-local-services";
import { InseeMelodiPopulationHistoryAdapter } from "../adapters/insee-melodi/insee-melodi-population-history";
import { FakeClimateAdapter } from "../adapters/meteo-france/fake-climate";
import { MeteoFranceClimateAdapter } from "../adapters/meteo-france/meteo-france-climate";
import { FakePresidentialElectionAdapter } from "../adapters/ministere-interieur/fake-presidential-election";
import { MinistereInterieurPresidentialElectionAdapter } from "../adapters/ministere-interieur/ministere-interieur-presidential-election";
import { FakeLandCoverAdapter } from "../adapters/ofb-cerema/fake-land-cover";
import { OfbCeremaLandCoverAdapter } from "../adapters/ofb-cerema/ofb-cerema-land-cover";
import { FakeBuildingPermitsAdapter } from "../adapters/sdes-sitadel/fake-building-permits";
import { SdesSitadelBuildingPermitsAdapter } from "../adapters/sdes-sitadel/sdes-sitadel-building-permits";
import { FakeTransportAdapter } from "../adapters/sncf/fake-transport";
import { SncfTransportAdapter } from "../adapters/sncf/sncf-transport";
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
	const jsonClient = (options: Parameters<typeof createJsonClient>[0]) => {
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
		buildingPermits: new SdesSitadelBuildingPermitsAdapter(
			createTextClient({ concurrency: 1, timeoutMs: 600_000 }),
		),
		cityDirectory: new GeoApiGouvCityDirectoryAdapter({ getJson: geoApi }),
		climate: new MeteoFranceClimateAdapter({
			getJson: jsonClient({ timeoutMs: 120_000 }),
			getText: createTextClient({ concurrency: 8 }),
		}),
		commuting: new InseeMelodiCommutingAdapter(inseeMelodi),
		crimeStatistics: new DataGouvTabularCrimeStatisticsAdapter(dataGouvTabular),
		developmentTax: new DataEconomieGouvDevelopmentTaxAdapter(
			dataEconomie,
			new Date().toISOString().slice(0, 10),
		),
		educationStatistics: new InseeMelodiEducationStatisticsAdapter(inseeMelodi),
		employmentStatistics: new InseeMelodiEmploymentStatisticsAdapter(inseeMelodi),
		energyPerformance: new AdemeEnergyPerformanceAdapter(jsonClient({ concurrency: 4 })),
		housingStock: new InseeMelodiHousingStockAdapter(inseeMelodi),
		housingZoning: new DataGouvTabularHousingZoneAdapter(dataGouvTabular),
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
		rents: new DataGouvTabularRentsAdapter(dataGouvTabular),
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
