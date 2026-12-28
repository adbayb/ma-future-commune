import type { IncomeStatistics } from "../../domain/income-statistics";
import type { CityDataLookupPort } from "./city-data-lookup";

export type IncomeStatisticsPort = CityDataLookupPort<IncomeStatistics>;
