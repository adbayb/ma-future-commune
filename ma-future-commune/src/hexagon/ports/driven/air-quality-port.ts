import type { AirQuality } from "../../domain/air-quality";
import type { CityDataLookup } from "./city-data-lookup";

export type AirQualityPort = CityDataLookup<AirQuality>;
