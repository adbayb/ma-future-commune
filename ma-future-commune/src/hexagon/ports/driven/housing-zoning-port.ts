import type { HousingZone } from "../../domain/housing-zone";
import type { CityDataLookup } from "./city-data-lookup";

export type HousingZoningPort = CityDataLookup<HousingZone>;
