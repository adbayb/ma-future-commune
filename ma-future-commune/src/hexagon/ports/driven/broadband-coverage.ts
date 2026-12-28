import type { BroadbandCoverage } from "../../domain/broadband-coverage";
import type { CityDataLookupPort } from "./city-data-lookup";

export type BroadbandCoveragePort = CityDataLookupPort<BroadbandCoverage>;
