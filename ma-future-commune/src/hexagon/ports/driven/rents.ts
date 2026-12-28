import type { Rents } from "../../domain/rents";
import type { CityDataLookupPort } from "./city-data-lookup";

export type RentsPort = CityDataLookupPort<Rents>;
