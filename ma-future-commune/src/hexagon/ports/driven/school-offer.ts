import type { SchoolOffer } from "../../domain/school-offer";
import type { CityDataLookupPort } from "./city-data-lookup";

export type SchoolOfferPort = CityDataLookupPort<SchoolOffer>;
