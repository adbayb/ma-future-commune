import type { IncomeStatistics } from "../../domain/income-statistics";
import type { CityDataLookupPort } from "./city-data-lookup-port";

export type IncomeStatisticsPort = CityDataLookupPort<IncomeStatistics>;
