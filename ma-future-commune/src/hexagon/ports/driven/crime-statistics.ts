import type { CrimeStatistics } from "../../domain/crime-statistics";
import type { CityDataLookupPort } from "./city-data-lookup";

export type CrimeStatisticsPort = CityDataLookupPort<CrimeStatistics>;
