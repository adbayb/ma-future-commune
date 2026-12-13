import type { MunicipalFinances } from "../../domain/municipal-finances";
import type { CityDataLookup } from "./city-data-lookup";

export type MunicipalFinancesPort = CityDataLookup<MunicipalFinances>;
