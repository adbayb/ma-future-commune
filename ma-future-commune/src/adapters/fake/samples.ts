import type { HousingZone } from "../../hexagon";
import {
	City,
	CrimeStatistics,
	IncomeStatistics,
	LocalServices,
	NaturalRisks,
	PlanningDocument,
	RealEstatePrices,
	SchoolOffer,
	Transport,
	AgeStructure,
	BroadbandCoverage,
	DevelopmentTax,
	EducationStatistics,
	EmploymentStatistics,
	HousingStock,
	LandSales,
	LocalTaxRates,
	PopulationHistory,
	Rents,
} from "../../hexagon";

/*
 * Demonstration data: orders of magnitude close to reality, not official figures. They feed the
 * offline build (`DATA_SOURCE=fake`) and the default state of the fake adapters.
 */
const DEMO_COMPARISON_CITIES = [
	{
		name: "Versailles",
		area: 26.2,
		burglary: 4.5,
		code: "78646",
		population: 85_000,
		postalCode: "78000",
		tax: 38,
	},
	{
		name: "Poissy",
		area: 13.3,
		burglary: 5.2,
		code: "78498",
		population: 38_000,
		postalCode: "78300",
		tax: 41,
	},
	{
		name: "Rambouillet",
		area: 35.2,
		burglary: 3.1,
		code: "78517",
		population: 27_000,
		postalCode: "78120",
		tax: 39,
	},
	{
		name: "Sartrouville",
		area: 8.5,
		burglary: 5.5,
		code: "78586",
		population: 52_000,
		postalCode: "78500",
		tax: 36,
	},
	{
		name: "Saint-Germain-en-Laye",
		area: 48.3,
		burglary: 4,
		code: "78551",
		population: 45_000,
		postalCode: "78100",
		tax: 33,
	},
	{
		name: "Montigny-le-Bretonneux",
		area: 11.5,
		burglary: 3.5,
		code: "78423",
		population: 33_000,
		postalCode: "78180",
		tax: 35,
	},
	{
		name: "Mantes-la-Jolie",
		area: 9.4,
		burglary: 6,
		code: "78361",
		population: 45_000,
		postalCode: "78200",
		tax: 43,
	},
] as const;

export const SAMPLE_CITIES: readonly City[] = [
	new City({
		name: "Nantes",
		areaKm2: 65.2,
		center: { latitude: 47.2173, longitude: -1.5534 },
		code: "44109",
		department: { name: "Loire-Atlantique", code: "44" },
		intercommunality: { name: "Nantes Métropole", code: "244400404" },
		population: 323_000,
		postalCodes: ["44000", "44100", "44200", "44300"],
		region: { name: "Pays de la Loire", code: "52" },
	}),
	new City({
		name: "Annecy",
		areaKm2: 66.9,
		center: { latitude: 45.8992, longitude: 6.1294 },
		code: "74010",
		department: { name: "Haute-Savoie", code: "74" },
		intercommunality: { name: "CA du Grand Annecy", code: "200066793" },
		population: 131_000,
		postalCodes: ["74000", "74370", "74600", "74940", "74960"],
		region: { name: "Auvergne-Rhône-Alpes", code: "84" },
	}),
	new City({
		name: "Vannes",
		areaKm2: 32.3,
		center: { latitude: 47.6559, longitude: -2.7603 },
		code: "56260",
		department: { name: "Morbihan", code: "56" },
		intercommunality: { name: "Golfe du Morbihan - Vannes Agglomération", code: "200067932" },
		population: 55_000,
		postalCodes: ["56000"],
		region: { name: "Bretagne", code: "53" },
	}),
	...DEMO_COMPARISON_CITIES.map((city) => {
		return new City({
			name: city.name,
			areaKm2: city.area,
			center: undefined,
			code: city.code,
			department: { name: "Yvelines", code: "78" },
			intercommunality:
				city.code === "78646"
					? { name: "Versailles Grand Parc", code: "200033181" }
					: undefined,
			population: city.population,
			postalCodes: [city.postalCode],
			region: { name: "Île-de-France", code: "11" },
		});
	}),
];

export const SAMPLE_TRANSPORT: Readonly<Record<string, Transport>> = {
	"44109": new Transport({
		lines: [{ name: "Nantes - La Rochelle", mode: "Train", stations: ["Nantes"] }],
		planned: undefined,
		source: "sncf",
	}),
	"78646": new Transport({
		lines: [
			{ name: "C", mode: "RER", stations: ["Versailles Château Rive Gauche"] },
			{ name: "L", mode: "Train", stations: ["Versailles Rive Droite"] },
		],
		planned: [{ name: "Projet de liaison", station: "Versailles", status: "À l'étude" }],
		source: "ile-de-france-mobilites",
	}),
};

export const SAMPLE_LOCAL_TAX_RATES: Readonly<Record<string, LocalTaxRates>> = {
	...Object.fromEntries(
		DEMO_COMPARISON_CITIES.map((city) => {
			return [
				city.code,
				new LocalTaxRates({
					developedLand: city.tax,
					developedLandCity: city.tax - 3,
					developedLandIntercommunality: 2,
					secondaryHousing: 25,
					undevelopedLand: 45,
					wasteCollection: 7,
					year: 2024,
				}),
			];
		}),
	),
	"44109": new LocalTaxRates({
		developedLand: 46.9,
		developedLandCity: 44.5,
		developedLandIntercommunality: 0,
		secondaryHousing: 39.5,
		undevelopedLand: 60.2,
		wasteCollection: 8.7,
		year: 2024,
	}),
	"56260": new LocalTaxRates({
		developedLand: 41.6,
		developedLandCity: 38.9,
		developedLandIntercommunality: 1.9,
		secondaryHousing: 33.8,
		undevelopedLand: 52.1,
		wasteCollection: undefined,
		year: 2024,
	}),
	"74010": new LocalTaxRates({
		developedLand: 26.3,
		developedLandCity: 24.1,
		developedLandIntercommunality: 1.2,
		secondaryHousing: 25.1,
		undevelopedLand: 38.4,
		wasteCollection: 6.1,
		year: 2024,
	}),
};

export const SAMPLE_INCOME_STATISTICS: Readonly<Record<string, IncomeStatistics>> = {
	...Object.fromEntries(
		DEMO_COMPARISON_CITIES.map((city, index) => {
			return [
				city.code,
				new IncomeStatistics({
					medianLivingStandard: 21_500 + index * 1300,
					povertyRate: 15 - index * 0.9,
					year: 2021,
				}),
			];
		}),
	),
	"44109": new IncomeStatistics({ medianLivingStandard: 23_500, povertyRate: 17, year: 2021 }),
	"56260": new IncomeStatistics({ medianLivingStandard: 22_900, povertyRate: 13.5, year: 2021 }),
	"74010": new IncomeStatistics({ medianLivingStandard: 28_700, povertyRate: 10.2, year: 2021 }),
	"78646": new IncomeStatistics({ medianLivingStandard: 30_000, povertyRate: 9, year: 2021 }),
};

export const SAMPLE_AGE_STRUCTURE: Readonly<Record<string, AgeStructure>> = {
	...Object.fromEntries(
		DEMO_COMPARISON_CITIES.map((city, index) => {
			// The older the commune, the lower its index in the list: ages vary across the demo communes.
			const { population } = city;
			const under15 = Math.round(population * (0.14 + index * 0.012));
			const from80 = Math.round(population * (0.06 - index * 0.004));
			const from65to79 = Math.round(population * (0.16 - index * 0.008));
			const from55to64 = Math.round(population * 0.12);
			const from40to54 = Math.round(population * 0.18);
			const from25to39 = Math.round(population * (0.18 + index * 0.006));

			const from15to24 =
				population - under15 - from80 - from65to79 - from55to64 - from40to54 - from25to39;

			return [
				city.code,
				new AgeStructure({
					from15to24,
					from25to39,
					from40to54,
					from55to64,
					from65to79,
					from80,
					under15,
					under20: under15 + Math.round(from15to24 * 0.5),
					year: 2022,
				}),
			];
		}),
	),
	"44109": new AgeStructure({
		from15to24: 61_485,
		from25to39: 83_845,
		from40to54: 55_953,
		from55to64: 28_699,
		from65to79: 31_950,
		from80: 14_937,
		under15: 50_865,
		under20: 75_326,
		year: 2023,
	}),
	"56260": new AgeStructure({
		from15to24: 9000,
		from25to39: 10_500,
		from40to54: 9800,
		from55to64: 7600,
		from65to79: 9200,
		from80: 3900,
		under15: 8200,
		under20: 11_800,
		year: 2023,
	}),
	"74010": new AgeStructure({
		from15to24: 17_000,
		from25to39: 28_000,
		from40to54: 24_000,
		from55to64: 14_500,
		from65to79: 15_500,
		from80: 6000,
		under15: 24_000,
		under20: 33_000,
		year: 2023,
	}),
};

export const SAMPLE_EDUCATION_STATISTICS: Readonly<Record<string, EducationStatistics>> = {
	"44109": new EducationStatistics({
		baccalaureate: 52_000,
		higherEducation: 120_000,
		noDiploma: 38_000,
		secondary: 45_000,
		year: 2021,
	}),
	"56260": new EducationStatistics({
		baccalaureate: 9000,
		higherEducation: 15_000,
		noDiploma: 8000,
		secondary: 10_000,
		year: 2021,
	}),
	"74010": new EducationStatistics({
		baccalaureate: 20_000,
		higherEducation: 42_000,
		noDiploma: 15_000,
		secondary: 25_000,
		year: 2021,
	}),
	"78646": new EducationStatistics({
		baccalaureate: 12_000,
		higherEducation: 34_000,
		noDiploma: 8000,
		secondary: 10_000,
		year: 2021,
	}),
};

export const SAMPLE_EMPLOYMENT_STATISTICS: Readonly<Record<string, EmploymentStatistics>> = {
	...Object.fromEntries(
		DEMO_COMPARISON_CITIES.map((city, index) => {
			return [
				city.code,
				new EmploymentStatistics({
					activePopulation: Math.round(city.population / 2),
					unemployedPopulation: Math.round(
						(city.population / 2) * (0.06 + index * 0.012),
					),
					year: 2021,
				}),
			];
		}),
	),
	"44109": new EmploymentStatistics({
		activePopulation: 165_000,
		unemployedPopulation: 20_000,
		year: 2021,
	}),
	"56260": new EmploymentStatistics({
		activePopulation: 25_000,
		unemployedPopulation: 2900,
		year: 2021,
	}),
	"74010": new EmploymentStatistics({
		activePopulation: 68_000,
		unemployedPopulation: 5600,
		year: 2021,
	}),
	"78646": new EmploymentStatistics({
		activePopulation: 42_000,
		unemployedPopulation: 3000,
		year: 2021,
	}),
};

const withPriceHistory = (
	prices: Readonly<Record<string, Omit<RealEstatePrices, "history">>>,
): Readonly<Record<string, RealEstatePrices>> => {
	return Object.fromEntries(
		Object.entries(prices).map(([code, current]) => {
			// Demo data: a steady yearly growth backwards from the current medians.
			const history = [-3, -2, -1, 0].map((offset) => {
				const factor = 1.04 ** offset;

				return {
					apartments:
						current.apartments === undefined
							? undefined
							: Math.round(current.apartments.medianPricePerSquareMeter * factor),
					houses:
						current.houses === undefined
							? undefined
							: Math.round(current.houses.medianPricePerSquareMeter * factor),
					year: current.year + offset,
				};
			});

			return [code, new RealEstatePrices({ ...current, history })];
		}),
	);
};

type RentsWithoutHistory = Omit<ConstructorParameters<typeof Rents>[0], "history">;

const withRentHistory = (
	rents: Readonly<Record<string, RentsWithoutHistory>>,
): Readonly<Record<string, Rents>> => {
	return Object.fromEntries(
		Object.entries(rents).map(([code, current]) => {
			const history = [-3, -2, -1, 0].map((offset) => {
				const factor = 1.03 ** offset;

				return {
					apartments:
						current.apartments === undefined
							? undefined
							: Math.round(current.apartments.rentPerSquareMeter * factor * 10) / 10,
					houses:
						current.houses === undefined
							? undefined
							: Math.round(current.houses.rentPerSquareMeter * factor * 10) / 10,
					year: current.year + offset,
				};
			});

			return [code, new Rents({ ...current, history })];
		}),
	);
};

export const SAMPLE_REAL_ESTATE_PRICES = withPriceHistory({
	...Object.fromEntries(
		DEMO_COMPARISON_CITIES.map((city, index) => {
			return [
				city.code,
				{
					apartments: {
						medianPricePerSquareMeter: 3000 + index * 450,
						salesCount: 300 + index * 40,
					},
					houses: {
						medianPricePerSquareMeter: 3500 + index * 500,
						salesCount: 100 + index * 10,
					},
					year: 2023,
				} satisfies Omit<RealEstatePrices, "history">,
			];
		}),
	),
	"44109": {
		apartments: { medianPricePerSquareMeter: 3600, salesCount: 4800 },
		houses: { medianPricePerSquareMeter: 4100, salesCount: 900 },
		year: 2023,
	},
	"56260": {
		apartments: { medianPricePerSquareMeter: 3500, salesCount: 700 },
		houses: { medianPricePerSquareMeter: 3700, salesCount: 350 },
		year: 2023,
	},
	"74010": {
		apartments: { medianPricePerSquareMeter: 5600, salesCount: 1700 },
		houses: { medianPricePerSquareMeter: 6400, salesCount: 250 },
		year: 2023,
	},
	"78646": {
		apartments: { medianPricePerSquareMeter: 7200, salesCount: 950 },
		houses: { medianPricePerSquareMeter: 8500, salesCount: 120 },
		year: 2023,
	},
});

export const SAMPLE_RENTS = withRentHistory({
	...Object.fromEntries(
		DEMO_COMPARISON_CITIES.map((city, index) => {
			return [
				city.code,
				{
					apartments: {
						isEstimated: false,
						listingCount: 400 + index * 50,
						rentPerSquareMeter: 12 + index * 1.1,
					},
					houses: {
						isEstimated: false,
						listingCount: 80,
						rentPerSquareMeter: 10.5 + index * 0.9,
					},
					year: 2025,
				} satisfies RentsWithoutHistory,
			];
		}),
	),
	"44109": {
		apartments: { isEstimated: false, listingCount: 65_568, rentPerSquareMeter: 14.5 },
		houses: { isEstimated: false, listingCount: 1200, rentPerSquareMeter: 12.1 },
		year: 2025,
	},
	"56260": {
		apartments: { isEstimated: false, listingCount: 900, rentPerSquareMeter: 12.4 },
		houses: { isEstimated: true, listingCount: 0, rentPerSquareMeter: 10.2 },
		year: 2025,
	},
	"74010": {
		apartments: { isEstimated: false, listingCount: 4300, rentPerSquareMeter: 19.8 },
		houses: undefined,
		year: 2025,
	},
	"78646": {
		apartments: { isEstimated: false, listingCount: 2100, rentPerSquareMeter: 22.3 },
		houses: { isEstimated: true, listingCount: 3, rentPerSquareMeter: 19.5 },
		year: 2025,
	},
});

export const SAMPLE_NATURAL_RISKS: Readonly<Record<string, NaturalRisks>> = {
	...Object.fromEntries(
		DEMO_COMPARISON_CITIES.map((city, index) => {
			return [
				city.code,
				new NaturalRisks({
					clayShrinkSwellExposure: "low",
					hazards: ["Inondation"],
					naturalDisasterCount: 3 + index,
					naturalDisasterEvents: undefined,
					radonPotential: 1,
					seismicZone: 1,
				}),
			];
		}),
	),
	"44109": new NaturalRisks({
		clayShrinkSwellExposure: "medium",
		hazards: ["Inondation", "Mouvement de terrain", "Phénomène lié à l'atmosphère"],
		naturalDisasterCount: 12,
		naturalDisasterEvents: undefined,
		radonPotential: 3,
		seismicZone: 3,
	}),
	"56260": new NaturalRisks({
		clayShrinkSwellExposure: "low",
		hazards: ["Inondation", "Submersion marine", "Phénomène lié à l'atmosphère"],
		naturalDisasterCount: 8,
		naturalDisasterEvents: undefined,
		radonPotential: 3,
		seismicZone: 2,
	}),
	"74010": new NaturalRisks({
		clayShrinkSwellExposure: "none",
		hazards: ["Inondation", "Mouvement de terrain", "Séisme", "Avalanche"],
		naturalDisasterCount: 15,
		naturalDisasterEvents: undefined,
		radonPotential: 2,
		seismicZone: 4,
	}),
	"78646": new NaturalRisks({
		clayShrinkSwellExposure: "medium",
		hazards: ["Inondation", "Mouvement de terrain"],
		naturalDisasterCount: 2,
		naturalDisasterEvents: [
			{ date: "2021-06-18", hazard: "Inondation et coulée de boue" },
			{ date: "2018-05-30", hazard: "Mouvement de terrain" },
		],
		radonPotential: 1,
		seismicZone: 1,
	}),
};

export const SAMPLE_SCHOOL_OFFER: Readonly<Record<string, SchoolOffer>> = {
	...Object.fromEntries(
		DEMO_COMPARISON_CITIES.map((city) => {
			return [
				city.code,
				new SchoolOffer({
					highSchools: Math.round(city.population / 10_000),
					middleSchools: Math.round(city.population / 9000),
					primarySchools: Math.round(city.population / 3000),
				}),
			];
		}),
	),
	"44109": new SchoolOffer({ highSchools: 30, middleSchools: 35, primarySchools: 140 }),
	"56260": new SchoolOffer({ highSchools: 8, middleSchools: 7, primarySchools: 25 }),
	"74010": new SchoolOffer({ highSchools: 12, middleSchools: 12, primarySchools: 55 }),
};

export const SAMPLE_LAND_SALES: Readonly<Record<string, LandSales>> = {
	"44109": new LandSales({
		fromYear: 2023,
		sales: [
			{ area: 350, price: 145_000 },
			{ area: 420, price: 168_000 },
			{ area: 510, price: 190_000 },
			{ area: 8000, price: 900_000 },
		],
		toYear: 2025,
	}),
	"56260": new LandSales({
		fromYear: 2023,
		sales: [
			{ area: 450, price: 120_000 },
			{ area: 600, price: 150_000 },
		],
		toYear: 2025,
	}),
	"78646": new LandSales({
		fromYear: 2023,
		sales: [
			{ area: 400, price: 280_000 },
			{ area: 500, price: 360_000 },
			{ area: 600, price: 450_000 },
		],
		toYear: 2025,
	}),
};

export const SAMPLE_DEVELOPMENT_TAX: Readonly<Record<string, DevelopmentTax>> = {
	"44109": new DevelopmentTax({ baseRate: 5, maxSectorRate: 20, year: 2026 }),
	"56260": new DevelopmentTax({ baseRate: 4, maxSectorRate: undefined, year: 2022 }),
	"78646": new DevelopmentTax({ baseRate: 5, maxSectorRate: 10, year: 2026 }),
};

export const SAMPLE_PLANNING_DOCUMENTS: Readonly<Record<string, PlanningDocument>> = {
	"44109": new PlanningDocument({ approvalDate: "2026-05-18", kind: "PLUi" }),
	"56260": new PlanningDocument({ approvalDate: "2024-02-02", kind: "PLU" }),
	"74010": new PlanningDocument({ approvalDate: "2026-03-26", kind: "PLUi" }),
	"78646": new PlanningDocument({ approvalDate: "2024-01-15", kind: "PLU" }),
};

export const SAMPLE_HOUSING_ZONES: Readonly<Record<string, HousingZone>> = {
	...Object.fromEntries(
		DEMO_COMPARISON_CITIES.map((city, index) => {
			const zones = [
				"A",
				"B1",
				"B2",
				"C",
				"B1",
				"A",
				"B2",
			] as const satisfies readonly HousingZone[];

			return [city.code, zones[index % zones.length] ?? "B1"];
		}),
	),
	"44109": "A",
	"56260": "B1",
	"74010": "A",
	"78646": "A",
};

export const SAMPLE_BROADBAND_COVERAGE: Readonly<Record<string, BroadbandCoverage>> = {
	...Object.fromEntries(
		DEMO_COMPARISON_CITIES.map((city, index) => {
			return [
				city.code,
				new BroadbandCoverage({
					date: "2026-06-30",
					fibreEligiblePremises: Math.round(city.population * (0.8 + index * 0.025)),
					premises: city.population,
				}),
			];
		}),
	),
	"44109": new BroadbandCoverage({
		date: "2026-06-30",
		fibreEligiblePremises: 225_000,
		premises: 231_000,
	}),
	"56260": new BroadbandCoverage({
		date: "2026-06-30",
		fibreEligiblePremises: 37_000,
		premises: 38_500,
	}),
	"74010": new BroadbandCoverage({
		date: "2026-06-30",
		fibreEligiblePremises: 86_000,
		premises: 92_000,
	}),
	"78646": new BroadbandCoverage({
		date: "2026-06-30",
		fibreEligiblePremises: 40_000,
		premises: 42_000,
	}),
};

export const SAMPLE_LOCAL_SERVICES: Readonly<Record<string, LocalServices>> = {
	...Object.fromEntries(
		DEMO_COMPARISON_CITIES.map((city) => {
			return [
				city.code,
				new LocalServices({
					facilityCounts: {
						bakery: Math.round(city.population / 1800),
						childcare: Math.round(city.population / 2500),
						dentist: Math.round(city.population / 1200),
						gendarmerie: 1,
						generalPractitioner: Math.round(city.population / 1000),
						hospital: 2,
						pharmacy: Math.round(city.population / 3000),
						police: 1,
						postOffice: Math.round(city.population / 15_000),
						supermarket: Math.round(city.population / 5000),
						swimmingPool: 2,
						trainStation: city.code === "78646" ? 3 : 1,
					},
					year: 2025,
				}),
			];
		}),
	),
	"44109": new LocalServices({
		facilityCounts: {
			bakery: 190,
			childcare: 160,
			dentist: 260,
			gendarmerie: 1,
			generalPractitioner: 380,
			hospital: 9,
			pharmacy: 110,
			police: 2,
			postOffice: 14,
			supermarket: 60,
			swimmingPool: 12,
			trainStation: 3,
		},
		year: 2025,
	}),
	"56260": new LocalServices({
		facilityCounts: {
			bakery: 40,
			childcare: 25,
			dentist: 50,
			gendarmerie: 1,
			generalPractitioner: 70,
			hospital: 2,
			pharmacy: 20,
			police: 1,
			postOffice: 3,
			supermarket: 14,
			swimmingPool: 2,
			trainStation: 1,
		},
		year: 2025,
	}),
	"74010": new LocalServices({
		facilityCounts: {
			bakery: 80,
			childcare: 55,
			dentist: 110,
			gendarmerie: 1,
			generalPractitioner: 130,
			hospital: 3,
			pharmacy: 45,
			police: 2,
			postOffice: 8,
			supermarket: 25,
			swimmingPool: 4,
			trainStation: 2,
		},
		year: 2025,
	}),
};

export const SAMPLE_POPULATION_HISTORY: Readonly<Record<string, PopulationHistory>> = {
	...Object.fromEntries(
		DEMO_COMPARISON_CITIES.map((city, index) => {
			return [
				city.code,
				new PopulationHistory({
					populationByYear: new Map([
						[2012, Math.round(city.population / (1 + 0.06 - index * 0.015))],
						[2017, Math.round(city.population / (1 + 0.03 - index * 0.007))],
						[2022, city.population],
					]),
				}),
			];
		}),
	),
	"44109": new PopulationHistory({
		populationByYear: new Map([
			[2012, 291_604],
			[2017, 309_346],
			[2022, 323_204],
		]),
	}),
	"56260": new PopulationHistory({
		populationByYear: new Map([
			[2012, 52_983],
			[2017, 53_352],
			[2022, 55_190],
		]),
	}),
	"74010": new PopulationHistory({
		populationByYear: new Map([
			[2013, 124_000],
			[2023, 131_000],
		]),
	}),
	"78646": new PopulationHistory({
		populationByYear: new Map([
			[2012, 82_000],
			[2017, 83_500],
			[2022, 85_000],
		]),
	}),
};

export const SAMPLE_CRIME_STATISTICS: Readonly<Record<string, CrimeStatistics>> = {
	...Object.fromEntries(
		DEMO_COMPARISON_CITIES.map((city) => {
			return [
				city.code,
				new CrimeStatistics({
					offences: [
						{
							label: "Cambriolages de logement",
							count:
								city.code === "78646"
									? 203
									: Math.round((city.population * city.burglary) / 2000),
							ratePerThousand: city.burglary,
						},
						{
							label: "Violences physiques hors cadre familial",
							count: Math.round(city.population * 0.003),
							ratePerThousand: 3,
						},
					],
					year: 2025,
				}),
			];
		}),
	),
	"44109": new CrimeStatistics({
		offences: [
			{ label: "Cambriolages de logement", count: 1227, ratePerThousand: 6.3 },
			{ label: "Violences physiques hors cadre familial", count: 1457, ratePerThousand: 4.4 },
			{ label: "Vols avec armes", count: 72, ratePerThousand: 0.2 },
		],
		year: 2025,
	}),
	"56260": new CrimeStatistics({
		offences: [
			{ label: "Cambriolages de logement", count: 160, ratePerThousand: 4.2 },
			{ label: "Vols avec armes", count: undefined, ratePerThousand: undefined },
		],
		year: 2025,
	}),
	"74010": new CrimeStatistics({
		offences: [{ label: "Cambriolages de logement", count: 260, ratePerThousand: 4 }],
		year: 2025,
	}),
};

export const SAMPLE_HOUSING_STOCK: Readonly<Record<string, HousingStock>> = {
	...Object.fromEntries(
		DEMO_COMPARISON_CITIES.map((city, index) => {
			const dwellings = Math.round(city.population * 0.55);
			const mainResidences = Math.round(dwellings * 0.9);

			return [
				city.code,
				new HousingStock({
					dwellings,
					houses: Math.round(dwellings * 0.2),
					mainResidences,
					ownerOccupied: Math.round(mainResidences * 0.5),
					secondaryResidences: Math.round(dwellings * 0.03),
					socialRented: Math.round(mainResidences * (0.08 + index * 0.012)),
					vacantDwellings: Math.round(dwellings * (0.05 + index * 0.004)),
					year: 2022,
				}),
			];
		}),
	),
	"44109": new HousingStock({
		dwellings: 190_000,
		houses: 38_000,
		mainResidences: 172_000,
		ownerOccupied: 63_000,
		secondaryResidences: 4000,
		socialRented: 35_000,
		vacantDwellings: 14_000,
		year: 2022,
	}),
	"56260": new HousingStock({
		dwellings: 33_000,
		houses: 12_500,
		mainResidences: 28_500,
		ownerOccupied: 13_500,
		secondaryResidences: 1800,
		socialRented: 5000,
		vacantDwellings: 2700,
		year: 2022,
	}),
	"74010": new HousingStock({
		dwellings: 72_000,
		houses: 11_000,
		mainResidences: 63_000,
		ownerOccupied: 30_000,
		secondaryResidences: 4500,
		socialRented: 12_000,
		vacantDwellings: 4500,
		year: 2022,
	}),
	"78646": new HousingStock({
		dwellings: 45_000,
		houses: 8000,
		mainResidences: 40_000,
		ownerOccupied: 20_000,
		secondaryResidences: 2000,
		socialRented: 6000,
		vacantDwellings: 3000,
		year: 2022,
	}),
};
