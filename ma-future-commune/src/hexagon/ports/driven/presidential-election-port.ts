import type { PresidentialElection } from "../../domain/presidential-election";
import type { CityDataLookup } from "./city-data-lookup";

export type PresidentialElectionPort = CityDataLookup<PresidentialElection>;
