import type { MedicalAccess } from "../../domain/medical-access";
import type { CityDataLookupPort } from "./city-data-lookup-port";

export type MedicalAccessPort = CityDataLookupPort<MedicalAccess>;
