import { toSearchIndex } from "../../../adapters/astro/react/search-index";
import { listCities } from "../index";

/**
 * Serve the commune search index as a static file: the home page loads it after rendering instead
 * of embedding every commune in its HTML.
 *
 * @returns The index as JSON.
 */
export const GET = async () => {
	const cities = await listCities();

	return Response.json(toSearchIndex(cities), {
		headers: { "Content-Type": "application/json" },
	});
};
