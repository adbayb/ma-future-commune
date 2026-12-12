import { ArcepBroadbandCoverageAdapter } from "../adapters/arcep/broadband-coverage-adapter";
import { CeremaDv3fRealEstatePricesAdapter } from "../adapters/cerema-dv3f/real-estate-prices-adapter";
import { DataEconomieGouvDevelopmentTaxAdapter } from "../adapters/data-economie-gouv/development-tax-adapter";
import { DataEconomieGouvLocalTaxRatesAdapter } from "../adapters/data-economie-gouv/local-tax-rates-adapter";
import { DataEducationGouvSchoolOfferAdapter } from "../adapters/data-education-gouv/school-offer-adapter";
import { DataGouvCrimeStatisticsAdapter } from "../adapters/data-gouv-tabular/crime-statistics-adapter";
import { DataGouvHousingZoningAdapter } from "../adapters/data-gouv-tabular/housing-zoning-adapter";
import { DataGouvRentsAdapter } from "../adapters/data-gouv-tabular/rents-adapter";
import { FakeCityDataLookupAdapter } from "../adapters/fake/city-data-lookup";
import { FakeCityDirectoryAdapter } from "../adapters/fake/city-directory-adapter";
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
import { GeoApiGouvCityDirectoryAdapter } from "../adapters/geo-api-gouv/city-directory-adapter";
import { GeoDvfLandSalesAdapter } from "../adapters/geo-dvf/land-sales-adapter";
import { GeoportailUrbanismePlanningDocumentAdapter } from "../adapters/geoportail-urbanisme/planning-document-adapter";
import { GeorisquesNaturalRisksAdapter } from "../adapters/georisques/natural-risks-adapter";
import {
	createBytesClient,
	createCachedJsonClient,
	createJsonClient,
	createTextClient,
} from "../adapters/http";
import type { HttpClientOptions } from "../adapters/http";
import { IleDeFranceMobilitesTransportAdapter } from "../adapters/ile-de-france-mobilites/transport-adapter";
import { InseeMelodiAgeStructureAdapter } from "../adapters/insee-melodi/age-structure-adapter";
import { InseeMelodiEducationStatisticsAdapter } from "../adapters/insee-melodi/education-statistics-adapter";
import { InseeMelodiEmploymentStatisticsAdapter } from "../adapters/insee-melodi/employment-statistics-adapter";
import { InseeMelodiHousingStockAdapter } from "../adapters/insee-melodi/housing-stock-adapter";
import { InseeMelodiIncomeStatisticsAdapter } from "../adapters/insee-melodi/income-statistics-adapter";
import { InseeMelodiLocalServicesAdapter } from "../adapters/insee-melodi/local-services-adapter";
import { createMelodiFileSource } from "../adapters/insee-melodi/melodi-file-source";
import { InseeMelodiPopulationHistoryAdapter } from "../adapters/insee-melodi/population-history-adapter";
import { SncfTransportAdapter } from "../adapters/sncf/transport-adapter";
import type { GetCityProfiles } from "../hexagon";

type GetCityProfilesDependencies = ConstructorParameters<typeof GetCityProfiles>[0];

// Building-land sales are scarce: three years of transfers give more reliable medians.
const LAND_SALES_YEAR_COUNT = 3;

export const createFakeAdapters = (): GetCityProfilesDependencies => {
	return {
		ageStructure: new FakeCityDataLookupAdapter(SAMPLE_AGE_STRUCTURE),
		broadbandCoverage: new FakeCityDataLookupAdapter(SAMPLE_BROADBAND_COVERAGE),
		cityDirectory: new FakeCityDirectoryAdapter(),
		crimeStatistics: new FakeCityDataLookupAdapter(SAMPLE_CRIME_STATISTICS),
		developmentTax: new FakeCityDataLookupAdapter(SAMPLE_DEVELOPMENT_TAX),
		educationStatistics: new FakeCityDataLookupAdapter(SAMPLE_EDUCATION_STATISTICS),
		employmentStatistics: new FakeCityDataLookupAdapter(SAMPLE_EMPLOYMENT_STATISTICS),
		housingStock: new FakeCityDataLookupAdapter(SAMPLE_HOUSING_STOCK),
		housingZoning: new FakeCityDataLookupAdapter(SAMPLE_HOUSING_ZONES),
		incomeStatistics: new FakeCityDataLookupAdapter(SAMPLE_INCOME_STATISTICS),
		landSales: new FakeCityDataLookupAdapter(SAMPLE_LAND_SALES),
		localServices: new FakeCityDataLookupAdapter(SAMPLE_LOCAL_SERVICES),
		localTaxRates: new FakeCityDataLookupAdapter(SAMPLE_LOCAL_TAX_RATES),
		naturalRisks: new FakeCityDataLookupAdapter(SAMPLE_NATURAL_RISKS),
		planningDocument: new FakeCityDataLookupAdapter(SAMPLE_PLANNING_DOCUMENTS),
		populationHistory: new FakeCityDataLookupAdapter(SAMPLE_POPULATION_HISTORY),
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
		broadbandCoverage: new ArcepBroadbandCoverageAdapter(
			createTextClient({ timeoutMs: 120_000 }),
		),
		cityDirectory: new GeoApiGouvCityDirectoryAdapter({ getJson: geoApi }),
		crimeStatistics: new DataGouvCrimeStatisticsAdapter(dataGouvTabular),
		developmentTax: new DataEconomieGouvDevelopmentTaxAdapter(
			dataEconomie,
			new Date().toISOString().slice(0, 10),
		),
		educationStatistics: new InseeMelodiEducationStatisticsAdapter(inseeMelodi),
		employmentStatistics: new InseeMelodiEmploymentStatisticsAdapter(inseeMelodi),
		housingStock: new InseeMelodiHousingStockAdapter(inseeMelodi),
		housingZoning: new DataGouvHousingZoningAdapter(dataGouvTabular),
		incomeStatistics: new InseeMelodiIncomeStatisticsAdapter(inseeMelodi),
		landSales: new GeoDvfLandSalesAdapter({
			getBytes: createBytesClient({ concurrency: 2, timeoutMs: 120_000 }),
			getText: createTextClient({ concurrency: 2 }),
			years: Array.from({ length: LAND_SALES_YEAR_COUNT }, (_, index) => {
				return currentYear - 1 - index;
			}),
		}),
		localServices: new InseeMelodiLocalServicesAdapter(inseeMelodi),
		localTaxRates: new DataEconomieGouvLocalTaxRatesAdapter(dataEconomie),
		naturalRisks: new GeorisquesNaturalRisksAdapter(jsonClient({ concurrency: 8, retries: 5 })),
		planningDocument: new GeoportailUrbanismePlanningDocumentAdapter({
			getGeoJson: geoApi,
			getGpuJson: jsonClient({ concurrency: 4 }),
		}),
		populationHistory: new InseeMelodiPopulationHistoryAdapter(inseeMelodi),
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
