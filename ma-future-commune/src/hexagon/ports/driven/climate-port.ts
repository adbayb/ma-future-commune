import type { Climate } from "../../domain/climate";
import type { CityDataLookup } from "./city-data-lookup";

export type ClimatePort = CityDataLookup<Climate>;
