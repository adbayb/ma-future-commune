import type { HousingZone } from "../../domain/housing-zone";
import type { CityDataLookupPort } from "./city-data-lookup-port";

export type HousingZonePort = CityDataLookupPort<HousingZone>;
