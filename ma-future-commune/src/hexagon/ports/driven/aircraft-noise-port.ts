import type { AircraftNoise } from "../../domain/aircraft-noise";
import type { CityDataLookupPort } from "./city-data-lookup-port";

export type AircraftNoisePort = CityDataLookupPort<AircraftNoise>;
