import type { AirQuality } from "../../domain/air-quality";
import type { CityDataLookupPort } from "./city-data-lookup-port";

export type AirQualityPort = CityDataLookupPort<AirQuality>;
