import type { PlanningDocument } from "../../domain/planning-document";
import type { CityDataLookupPort } from "./city-data-lookup-port";

export type PlanningDocumentPort = CityDataLookupPort<PlanningDocument>;
