import type { AircraftNoise } from "../../domain/aircraft-noise";
import type { CityDataLookup } from "./city-data-lookup";

export type AircraftNoisePort = CityDataLookup<AircraftNoise>;
