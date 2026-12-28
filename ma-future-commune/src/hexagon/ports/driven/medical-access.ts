import type { MedicalAccess } from "../../domain/medical-access";
import type { CityDataLookupPort } from "./city-data-lookup";

export type MedicalAccessPort = CityDataLookupPort<MedicalAccess>;
