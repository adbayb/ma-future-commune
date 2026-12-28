import type { LocalTaxRates } from "../../domain/local-tax-rates";
import type { CityDataLookupPort } from "./city-data-lookup";

export type LocalTaxRatesPort = CityDataLookupPort<LocalTaxRates>;
