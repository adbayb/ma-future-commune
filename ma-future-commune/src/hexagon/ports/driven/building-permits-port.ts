import type { BuildingPermits } from "../../domain/building-permits";
import type { CityDataLookupPort } from "./city-data-lookup-port";

export type BuildingPermitsPort = CityDataLookupPort<BuildingPermits>;
