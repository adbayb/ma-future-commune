import type { EnergyPerformance } from "../../domain/energy-performance";
import type { CityDataLookupPort } from "./city-data-lookup";

export type EnergyPerformancePort = CityDataLookupPort<EnergyPerformance>;
