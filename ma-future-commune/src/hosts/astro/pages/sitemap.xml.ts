import { getCityHref } from "../../../adapters/astro/react/format";
import { listCities } from "../index";

const BASE_URL = import.meta.env.BASE_URL.replace(/\/?$/u, "/");

/**
 * Serve the sitemap of every indexable page: crawlers discover the commune pages from it instead of
 * following the paginated lists.
 *
 * @param context - The Astro endpoint context.
 * @param context.site - The public origin of the site.
 * @returns The sitemap as XML.
 */
export const GET = async ({ site }: { site: undefined | URL }) => {
	const origin = site?.origin ?? "";
	const cities = await listCities();

	const paths = [
		BASE_URL,
		`${BASE_URL}villes/`,
		`${BASE_URL}score/`,
		...cities.map((city) => {
			return getCityHref(BASE_URL, city.slug);
		}),
	];

	const body = paths
		.map((path) => {
			return `<url><loc>${origin}${path}</loc></url>`;
		})
		.join("");

	return new Response(
		`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${body}</urlset>`,
		{ headers: { "Content-Type": "application/xml" } },
	);
};
