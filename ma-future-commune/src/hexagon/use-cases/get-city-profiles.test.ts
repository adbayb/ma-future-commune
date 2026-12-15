import { describe, expect, test } from "vitest";
import { FakeEnergyPerformanceAdapter } from "../../adapters/ademe/fake-energy-performance-adapter";
import { FakeBroadbandCoverageAdapter } from "../../adapters/arcep/fake-broadband-coverage-adapter";
import { FakeAirQualityAdapter } from "../../adapters/atmo-france/fake-air-quality-adapter";
import { FakeRealEstatePricesAdapter } from "../../adapters/cerema-dv3f/fake-real-estate-prices-adapter";
import { FakeCityDataLookupAdapter } from "../../adapters/city-data-lookup/fake-city-data-lookup-adapter";
import { FakeDevelopmentTaxAdapter } from "../../adapters/data-economie-gouv/fake-development-tax-adapter";
import { FakeLocalTaxRatesAdapter } from "../../adapters/data-economie-gouv/fake-local-tax-rates-adapter";
import { FakeMunicipalFinancesAdapter } from "../../adapters/data-economie-gouv/fake-municipal-finances-adapter";
import { FakeSchoolOfferAdapter } from "../../adapters/data-education-gouv/fake-school-offer-adapter";
import { FakeCrimeStatisticsAdapter } from "../../adapters/data-gouv-tabular/fake-crime-statistics-adapter";
import { FakeHousingZoneAdapter } from "../../adapters/data-gouv-tabular/fake-housing-zone-adapter";
import { FakeRentsAdapter } from "../../adapters/data-gouv-tabular/fake-rents-adapter";
import { FakeAircraftNoiseAdapter } from "../../adapters/dgac-peb/fake-aircraft-noise-adapter";
import { FakeMedicalAccessAdapter } from "../../adapters/drees/fake-medical-access-adapter";
import { FakeCityDirectoryAdapter } from "../../adapters/geo-api-gouv/fake-city-directory-adapter";
import { FakeLandSalesAdapter } from "../../adapters/geo-dvf/fake-land-sales-adapter";
import { FakePlanningDocumentAdapter } from "../../adapters/geoportail-urbanisme/fake-planning-document-adapter";
import { FakeNaturalRisksAdapter } from "../../adapters/georisques/fake-natural-risks-adapter";
import { FakeAgeStructureAdapter } from "../../adapters/insee-melodi/fake-age-structure-adapter";
import { FakeCommutingAdapter } from "../../adapters/insee-melodi/fake-commuting-adapter";
import { FakeEducationStatisticsAdapter } from "../../adapters/insee-melodi/fake-education-statistics-adapter";
import { FakeEmploymentStatisticsAdapter } from "../../adapters/insee-melodi/fake-employment-statistics-adapter";
import { FakeHousingStockAdapter } from "../../adapters/insee-melodi/fake-housing-stock-adapter";
import { FakeIncomeStatisticsAdapter } from "../../adapters/insee-melodi/fake-income-statistics-adapter";
import { FakeLocalServicesAdapter } from "../../adapters/insee-melodi/fake-local-services-adapter";
import { FakePopulationHistoryAdapter } from "../../adapters/insee-melodi/fake-population-history-adapter";
import { FakeClimateAdapter } from "../../adapters/meteo-france/fake-climate-adapter";
import { FakePresidentialElectionAdapter } from "../../adapters/ministere-interieur/fake-presidential-election-adapter";
import { FakeLandCoverAdapter } from "../../adapters/ofb-cerema/fake-land-cover-adapter";
import { FakeBuildingPermitsAdapter } from "../../adapters/sdes-sitadel/fake-building-permits-adapter";
import { City } from "../domain/city";
import { CrimeStatistics } from "../domain/crime-statistics";
import { GetCityProfiles } from "./get-city-profiles";

type GetCityProfilesDependencies = ConstructorParameters<typeof GetCityProfiles>[0];

const toCity = (code: string, population: number) => {
	return new City({
		name: `Commune ${code}`,
		areaKm2: 10,
		center: undefined,
		code,
		department: { name: "Loire-Atlantique", code: "44" },
		intercommunality: undefined,
		population,
		postalCodes: [],
		region: undefined,
	});
};

const toCrime = (rate: number, count: number) => {
	return new CrimeStatistics({
		offences: [{ label: "Cambriolages de logement", count, ratePerThousand: rate }],
		year: 2025,
	});
};

const createGetCityProfiles = (overrides: Partial<GetCityProfilesDependencies> = {}) => {
	return new GetCityProfiles({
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
		transport: new FakeCityDataLookupAdapter({}),
		...overrides,
	});
};

const getProfile = async (slug: string, overrides: Partial<GetCityProfilesDependencies> = {}) => {
	const profiles = await createGetCityProfiles(overrides).getCityProfiles();

	return profiles.find((profile) => {
		return profile.slug === slug;
	});
};

describe("getCityProfiles with fake adapters", () => {
	test("should return one profile per covered commune, sorted by name", async () => {
		const profiles = await createGetCityProfiles().getCityProfiles();

		expect(
			profiles.map((profile) => {
				return profile.name;
			}),
		).toStrictEqual([
			"Annecy",
			"Mantes-la-Jolie",
			"Montigny-le-Bretonneux",
			"Nantes",
			"Poissy",
			"Rambouillet",
			"Saint-Germain-en-Laye",
			"Sartrouville",
			"Vannes",
			"Versailles",
		]);
	});

	test("should estimate the property tax bill on half of the reference rental value", async () => {
		const profile = await getProfile("nantes-44109");

		expect(profile?.localTaxes?.estimate).toStrictEqual({
			propertyTax: 1173,
			rentalValue: 5000,
			wasteCollectionTax: 218,
		});
	});

	test("should derive the gross yield from the rents and the sale prices", async () => {
		const profile = await getProfile("nantes-44109");

		expect(profile?.rents?.apartments?.rentPerSquareMeter).toBe(14.5);
		expect(profile?.rents?.grossYield).toBeCloseTo(4.63, 2);
	});

	test("should keep the rents without a yield when sale prices are missing", async () => {
		const profile = await getProfile("nantes-44109", {
			realEstatePrices: new FakeCityDataLookupAdapter({}),
		});

		expect(profile?.rents?.apartments?.rentPerSquareMeter).toBe(14.5);
		expect(profile?.rents?.grossYield).toBeUndefined();
	});

	test("should leave the small communes out of the burglary comparison", async () => {
		// Small communes only publish exact zeros: they must not drag the national median to 0.
		const large = Array.from({ length: 10 }, (_, index) => {
			return toCity(`L${index}`, 5000);
		});

		const small = Array.from({ length: 10 }, (_, index) => {
			return toCity(`S${index}`, 200);
		});

		const crime: Record<string, CrimeStatistics> = {};

		for (const [index, { code }] of large.entries()) {
			crime[code] = toCrime(index + 1, 5);
		}

		for (const { code } of small) {
			crime[code] = toCrime(0, 0);
		}

		const profiles = await createGetCityProfiles({
			cityDirectory: {
				findAll: async () => {
					await Promise.resolve();

					return [...large, ...small];
				},
			},
			crimeStatistics: new FakeCityDataLookupAdapter(crime),
		}).getCityProfiles();

		const byCode = new Map(
			profiles.map((profile) => {
				return [profile.code, profile];
			}),
		);

		expect(byCode.get("L0")?.benchmark.burglaryComparison).toStrictEqual({
			median: 5.5,
			peerCount: 10,
		});

		expect(byCode.get("S0")?.benchmark.burglaryComparison).toBeUndefined();
		expect(byCode.get("S0")?.crime?.offences[0]?.ratePerThousand).toBe(0);
	});

	test("should derive density, unemployment rate, and diploma shares", async () => {
		const profile = await getProfile("nantes-44109");

		expect(profile?.density).toBe(4954);
		expect(profile?.employment).toStrictEqual({ unemploymentRate: 12.1, year: 2021 });

		expect(profile?.education).toStrictEqual({
			baccalaureateShare: 20.4,
			higherEducationShare: 47.1,
			noDiplomaShare: 14.9,
			secondaryShare: 17.6,
			year: 2021,
		});
	});

	test("should leave a section undefined when its source has no data for the commune", async () => {
		const profile = await getProfile("vannes-56260", {
			educationStatistics: new FakeCityDataLookupAdapter({}),
			localTaxRates: new FakeCityDataLookupAdapter({}),
			naturalRisks: new FakeCityDataLookupAdapter({}),
		});

		expect(profile?.education).toBeUndefined();
		expect(profile?.localTaxes).toBeUndefined();
		expect(profile?.naturalRisks).toBeUndefined();

		expect(profile?.income).toStrictEqual({
			medianLivingStandard: 22_900,
			povertyRate: 13.5,
			year: 2021,
		});
	});

	test("should split the property tax rate by local authority", async () => {
		const profile = await getProfile("vannes-56260");

		expect(profile?.localTaxes?.developedLandBreakdown).toStrictEqual({
			city: 38.9,
			intercommunality: 1.9,
			others: 0.8,
		});
	});

	test("should not estimate an amount whose rate is unknown", async () => {
		const profile = await getProfile("vannes-56260");

		expect(profile?.localTaxes?.estimate.wasteCollectionTax).toBeUndefined();
	});

	test("should summarize building-land sales without outlier plots", async () => {
		const profile = await getProfile("nantes-44109");

		expect(profile?.landPrices).toStrictEqual({
			fromYear: 2023,
			medianPlotArea: 420,
			medianPricePerSquareMeter: 400,
			salesCount: 3,
			toYear: 2025,
		});
	});

	test("should omit land prices with too few building-land sales", async () => {
		const profile = await getProfile("vannes-56260");

		expect(profile?.landPrices).toBeUndefined();
	});

	test("should estimate the communal development tax of a 100 m² main residence", async () => {
		const profile = await getProfile("nantes-44109");

		expect(profile?.developmentTax?.estimate).toStrictEqual({ amount: 2285, floorArea: 100 });
	});

	test("should derive the population trend over about ten years", async () => {
		const profile = await getProfile("annecy-74010");

		expect(profile?.populationTrend).toStrictEqual({
			annualChangeRate: 0.6,
			changeRate: 5.6,
			fromPopulation: 124_000,
			fromYear: 2013,
			toPopulation: 131_000,
			toYear: 2023,
		});
	});

	test("should derive fibre coverage and housing shares", async () => {
		const profile = await getProfile("vannes-56260");

		expect(profile?.broadband?.fibreCoverageShare).toBe(96.1);

		expect(profile?.housing).toStrictEqual({
			dwellings: 33_000,
			houseShare: 37.9,
			ownerOccupiedShare: 47.4,
			secondaryResidenceShare: 5.5,
			socialRentalShare: 17.5,
			vacancyShare: 8.2,
			year: 2022,
		});
	});
});

describe("getCityProfiles with the living-conditions sources", () => {
	test("should expose the derived sections of a commune that has every source", async () => {
		const profile = await getProfile("nantes-44109");

		expect(profile?.municipalFinances?.debtRepaymentYears).toBeGreaterThanOrEqual(0);
		expect(profile?.medicalAccess?.isDesert).toBe(false);
		expect(profile?.energyPerformance?.diagnosticCount).toBeGreaterThan(0);
		expect(profile?.commuting?.carShare).toBeLessThan(100);
		expect(profile?.landCover?.artificialisedShare).toBeGreaterThan(0);
		expect(profile?.buildingPermits?.averagePerYear).toBeGreaterThan(0);
		expect(profile?.presidentialElection?.rounds).toHaveLength(2);
	});

	test("should keep a commune without any of these sources", async () => {
		const profile = await getProfile("nantes-44109", {
			airQuality: new FakeCityDataLookupAdapter({}),
			climate: new FakeCityDataLookupAdapter({}),
			municipalFinances: new FakeCityDataLookupAdapter({}),
		});

		expect(profile?.airQuality).toBeUndefined();
		expect(profile?.climate).toBeUndefined();
		expect(profile?.municipalFinances).toBeUndefined();
	});
});

describe("getCityProfiles with aircraft noise", () => {
	test("should expose the exposure level of a commune under a noise exposure plan", async () => {
		const profile = await getProfile("nantes-44109");

		expect(profile?.aircraftNoise).toMatchObject({ level: 1, zone: "C" });
	});

	test("should leave a commune without plan unexposed", async () => {
		const profile = await getProfile("nantes-44109", {
			aircraftNoise: new FakeCityDataLookupAdapter({}),
		});

		expect(profile?.aircraftNoise).toBeUndefined();
	});
});
