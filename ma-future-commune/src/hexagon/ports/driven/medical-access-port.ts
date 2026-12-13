import type { MedicalAccess } from "../../domain/medical-access";
import type { CityDataLookup } from "./city-data-lookup";

export type MedicalAccessPort = CityDataLookup<MedicalAccess>;
