import type { EducationStatistics } from "../../domain/education-statistics";
import type { CityDataLookupPort } from "./city-data-lookup";

export type EducationStatisticsPort = CityDataLookupPort<EducationStatistics>;
