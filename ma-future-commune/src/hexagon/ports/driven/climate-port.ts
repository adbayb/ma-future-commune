import type { Climate } from "../../domain/climate";
import type { CityDataLookupPort } from "./city-data-lookup-port";

export type ClimatePort = CityDataLookupPort<Climate>;
