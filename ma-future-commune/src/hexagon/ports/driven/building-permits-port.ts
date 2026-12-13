import type { BuildingPermits } from "../../domain/building-permits";
import type { CityDataLookup } from "./city-data-lookup";

export type BuildingPermitsPort = CityDataLookup<BuildingPermits>;
