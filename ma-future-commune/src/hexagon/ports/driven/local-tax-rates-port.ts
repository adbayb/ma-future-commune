import type { LocalTaxRates } from "../../domain/local-tax-rates";
import type { CityDataLookupPort } from "./city-data-lookup-port";

export type LocalTaxRatesPort = CityDataLookupPort<LocalTaxRates>;
