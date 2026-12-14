import type { PresidentialElection } from "../../domain/presidential-election";
import type { CityDataLookupPort } from "./city-data-lookup-port";

export type PresidentialElectionPort = CityDataLookupPort<PresidentialElection>;
