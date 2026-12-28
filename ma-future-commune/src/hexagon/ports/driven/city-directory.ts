import type { City } from "../../domain/city";

/** The communes covered by the website. */
export type CityDirectoryPort = {
	findAll: () => Promise<readonly City[]>;
};
