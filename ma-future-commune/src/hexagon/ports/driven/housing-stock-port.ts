import type { HousingStock } from "../../domain/housing-stock";
import type { CityDataLookupPort } from "./city-data-lookup-port";

export type HousingStockPort = CityDataLookupPort<HousingStock>;
