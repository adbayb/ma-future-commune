import type { Transport } from "../../domain/transport";
import type { CityDataLookupPort } from "./city-data-lookup";

export type TransportPort = CityDataLookupPort<Transport>;
