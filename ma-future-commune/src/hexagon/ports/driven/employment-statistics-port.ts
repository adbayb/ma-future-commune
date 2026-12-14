import type { EmploymentStatistics } from "../../domain/employment-statistics";
import type { CityDataLookupPort } from "./city-data-lookup-port";

export type EmploymentStatisticsPort = CityDataLookupPort<EmploymentStatistics>;
