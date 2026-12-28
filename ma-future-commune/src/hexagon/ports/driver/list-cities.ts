export type ListCitiesPort = {
	listCities: () => Promise<ListCitiesOutput>;
};

type CitySummaryOutput = {
	name: string;
	code: string;
	department: TerritoryOutput;
	population: number;
	postalCodes: readonly string[];
	/** URL-safe and unique identifier of the commune. */
	slug: string;
};

/** Covered communes sorted by name. */
type ListCitiesOutput = readonly CitySummaryOutput[];

type TerritoryOutput = {
	name: string;
	code: string;
};
