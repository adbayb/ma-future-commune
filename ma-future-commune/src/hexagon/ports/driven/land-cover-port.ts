import type { LandCover } from "../../domain/land-cover";
import type { CityDataLookup } from "./city-data-lookup";

export type LandCoverPort = CityDataLookup<LandCover>;
