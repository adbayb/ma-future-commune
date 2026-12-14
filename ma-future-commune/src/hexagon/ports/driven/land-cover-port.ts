import type { LandCover } from "../../domain/land-cover";
import type { CityDataLookupPort } from "./city-data-lookup-port";

export type LandCoverPort = CityDataLookupPort<LandCover>;
