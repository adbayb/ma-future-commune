import type { LandSales } from "../../domain/land-sales";
import type { CityDataLookupPort } from "./city-data-lookup-port";

export type LandSalesPort = CityDataLookupPort<LandSales>;
