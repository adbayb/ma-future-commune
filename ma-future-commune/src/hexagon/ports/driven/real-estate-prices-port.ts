import type { RealEstatePrices } from "../../domain/real-estate-prices";
import type { CityDataLookupPort } from "./city-data-lookup-port";

export type RealEstatePricesPort = CityDataLookupPort<RealEstatePrices>;
