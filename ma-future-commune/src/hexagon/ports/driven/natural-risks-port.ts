import type { NaturalRisks } from "../../domain/natural-risks";
import type { CityDataLookupPort } from "./city-data-lookup-port";

export type NaturalRisksPort = CityDataLookupPort<NaturalRisks>;
