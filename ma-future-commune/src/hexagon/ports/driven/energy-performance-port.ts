import type { EnergyPerformance } from "../../domain/energy-performance";
import type { CityDataLookup } from "./city-data-lookup";

export type EnergyPerformancePort = CityDataLookup<EnergyPerformance>;
