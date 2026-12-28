import type { Commuting } from "../../domain/commuting";
import type { CityDataLookupPort } from "./city-data-lookup";

export type CommutingPort = CityDataLookupPort<Commuting>;
