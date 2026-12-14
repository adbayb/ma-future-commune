import type { CrimeStatistics } from "../../domain/crime-statistics";
import type { CityDataLookupPort } from "./city-data-lookup-port";

export type CrimeStatisticsPort = CityDataLookupPort<CrimeStatistics>;
