import { describe, expect, test } from "vitest";
import { FakeCityDataLookupAdapter } from "../../adapters/fake/fake-city-data-lookup-adapter";
import { FakeCityDirectoryAdapter } from "../../adapters/fake/fake-city-directory-adapter";
import { SAMPLE_AIR_QUALITY } from "../../adapters/fake/sample-air-quality";
import { SAMPLE_AIRCRAFT_NOISE } from "../../adapters/fake/sample-aircraft-noise";
import { SAMPLE_BUILDING_PERMITS } from "../../adapters/fake/sample-building-permits";
import { SAMPLE_CLIMATE } from "../../adapters/fake/sample-climate";
import { SAMPLE_COMMUTING } from "../../adapters/fake/sample-commuting";
import { SAMPLE_ENERGY_PERFORMANCE } from "../../adapters/fake/sample-energy-performance";
import { SAMPLE_LAND_COVER } from "../../adapters/fake/sample-land-cover";
import { SAMPLE_MEDICAL_ACCESS } from "../../adapters/fake/sample-medical-access";
import { SAMPLE_MUNICIPAL_FINANCES } from "../../adapters/fake/sample-municipal-finances";
import { SAMPLE_PRESIDENTIAL_ELECTION } from "../../adapters/fake/sample-presidential-election";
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
} from "../../adapters/fake/samples";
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
