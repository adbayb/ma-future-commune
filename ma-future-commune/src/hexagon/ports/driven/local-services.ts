import type { LocalServices } from "../../domain/local-services";
import type { CityDataLookupPort } from "./city-data-lookup";

export type LocalServicesPort = CityDataLookupPort<LocalServices>;
