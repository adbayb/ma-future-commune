import type { MunicipalFinances } from "../../domain/municipal-finances";
import type { CityDataLookupPort } from "./city-data-lookup";

export type MunicipalFinancesPort = CityDataLookupPort<MunicipalFinances>;
