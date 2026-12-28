import type { HousingStock } from "../../domain/housing-stock";
import type { CityDataLookupPort } from "./city-data-lookup";

export type HousingStockPort = CityDataLookupPort<HousingStock>;
