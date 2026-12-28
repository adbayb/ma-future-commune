import type { DevelopmentTax } from "../../domain/development-tax";
import type { CityDataLookupPort } from "./city-data-lookup";

export type DevelopmentTaxPort = CityDataLookupPort<DevelopmentTax>;
