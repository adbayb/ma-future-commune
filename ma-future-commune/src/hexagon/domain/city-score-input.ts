type Measurement = {
	value: number;
	year: number;
};

/** Indicators of one commune fed to the benchmark; each measurement is observed in a given year. */
export class CityScoreInput {
	/** Aircraft noise exposure level, from 0 (none known) to 3 (zone A of a noise exposure plan). */
	public readonly aircraftNoise: Measurement | undefined;

	public readonly burglary: Measurement | undefined;

	/** Share of employed residents commuting by car, in percent. */
	public readonly carShare: Measurement | undefined;

	public readonly childcare: Measurement | undefined;

	public readonly code: string;

	/** Years of gross savings needed to repay the municipal debt. */
	public readonly debtYears: Measurement | undefined;

	public readonly dentists: Measurement | undefined;

	/** Natural disaster orders recorded for the commune. */
	public readonly disasters: Measurement | undefined;

	public readonly doctors: Measurement | undefined;

	/** Share of premises eligible to fibre. */
	public readonly fibre: Measurement | undefined;

	/** Share of natural areas and water in the territory, in percent. */
	public readonly greenShare: Measurement | undefined;

	/** Yearly asking rent over the median sale price, in percent. */
	public readonly grossYield: Measurement | undefined;

	/** Physical hazard exposure (seismic zone and clay shrink-swell), from 0 (none) to 2. */
	public readonly hazards: Measurement | undefined;

	/** Days per year at 30 °C or more. */
	public readonly hotDays: Measurement | undefined;

	/** Median living standard per consumption unit, in euros per year. */
	public readonly income: Measurement | undefined;

	/** Accessibility to general practitioners (APL), in consultations per year and inhabitant. */
	public readonly medicalAccess: Measurement | undefined;

	/** Dwellings authorised per year per 1,000 existing dwellings. */
	public readonly newHomes: Measurement | undefined;

	public readonly pharmacies: Measurement | undefined;

	public readonly population: number;

	/** Annual population change rate, in percent. */
	public readonly populationTrend: Measurement | undefined;

	/** Share of people below the poverty line, in percent. */
	public readonly poverty: Measurement | undefined;

	/** Median sale price per square meter, in euros. */
	public readonly price: Measurement | undefined;

	/** Asking rent per square meter and month, in euros. */
	public readonly rent: Measurement | undefined;

	public readonly schools: Measurement | undefined;

	/** Share of social rental homes among main residences, in percent. */
	public readonly socialHousing: Measurement | undefined;

	public readonly stations: Measurement | undefined;

	/** Sunshine hours per year. */
	public readonly sunshine: Measurement | undefined;

	public readonly supermarkets: Measurement | undefined;

	public readonly tax: Measurement | undefined;

	/** Housing market tension, from 0 (zone C) to 4 (zone A bis). */
	public readonly tension: Measurement | undefined;

	/** Share of energy-performance diagnostics in class F or G, in percent. */
	public readonly thermalSieve: Measurement | undefined;

	public readonly unemployment: Measurement | undefined;

	/** Share of vacant dwellings, in percent. */
	public readonly vacancy: Measurement | undefined;

	public constructor(
		properties: Pick<
			CityScoreInput,
			| "aircraftNoise"
			| "burglary"
			| "carShare"
			| "childcare"
			| "code"
			| "debtYears"
			| "dentists"
			| "disasters"
			| "doctors"
			| "fibre"
			| "greenShare"
			| "grossYield"
			| "hazards"
			| "hotDays"
			| "income"
			| "medicalAccess"
			| "newHomes"
			| "pharmacies"
			| "population"
			| "populationTrend"
			| "poverty"
			| "price"
			| "rent"
			| "schools"
			| "socialHousing"
			| "stations"
			| "sunshine"
			| "supermarkets"
			| "tax"
			| "tension"
			| "thermalSieve"
			| "unemployment"
			| "vacancy"
		>,
	) {
		this.aircraftNoise = properties.aircraftNoise;
		this.burglary = properties.burglary;
		this.carShare = properties.carShare;
		this.childcare = properties.childcare;
		this.code = properties.code;
		this.debtYears = properties.debtYears;
		this.dentists = properties.dentists;
		this.disasters = properties.disasters;
		this.doctors = properties.doctors;
		this.fibre = properties.fibre;
		this.greenShare = properties.greenShare;
		this.grossYield = properties.grossYield;
		this.hazards = properties.hazards;
		this.hotDays = properties.hotDays;
		this.income = properties.income;
		this.medicalAccess = properties.medicalAccess;
		this.newHomes = properties.newHomes;
		this.pharmacies = properties.pharmacies;
		this.population = properties.population;
		this.populationTrend = properties.populationTrend;
		this.poverty = properties.poverty;
		this.price = properties.price;
		this.rent = properties.rent;
		this.schools = properties.schools;
		this.socialHousing = properties.socialHousing;
		this.stations = properties.stations;
		this.sunshine = properties.sunshine;
		this.supermarkets = properties.supermarkets;
		this.tax = properties.tax;
		this.tension = properties.tension;
		this.thermalSieve = properties.thermalSieve;
		this.unemployment = properties.unemployment;
		this.vacancy = properties.vacancy;
	}
}
