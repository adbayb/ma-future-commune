import type { PopulationHistory } from "../../domain/population-history";
import type { CityDataLookupPort } from "./city-data-lookup-port";

export type PopulationHistoryPort = CityDataLookupPort<PopulationHistory>;
