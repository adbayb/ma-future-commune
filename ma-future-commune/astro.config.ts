import { fileURLToPath } from "node:url";
import react from "@astrojs/react";
import type { AstroIntegration } from "astro";
import { defineConfig } from "astro/config";
import { writeSharedIconSprite } from "./src/startup/astro/shared-icon-sprite";
import { writeSharedStyleSheet } from "./src/startup/astro/shared-style-sheet";

const PAGES_DIRECTORY = "./src/startup/astro/pages";
const BASE = "/ma-future-commune";

const ROUTES = [
	{ entrypoint: "home.astro", pattern: "/" },
	{ entrypoint: "cities.astro", pattern: "/villes" },
	{ entrypoint: "city.astro", pattern: "/ville/[slug]" },
	{ entrypoint: "not-found.astro", pattern: "/404" },
	{ entrypoint: "score.astro", pattern: "/score" },
	{ entrypoint: "sitemap.xml.ts", pattern: "/sitemap.xml" },
	{ entrypoint: "search-index.json.ts", pattern: "/search-index.json" },
];

const adapterRoutes = (): AstroIntegration => {
	return {
		name: "adapter-routes",
		hooks: {
			"astro:build:done": async ({ dir }) => {
				const directory = fileURLToPath(dir);

				await writeSharedStyleSheet(directory, `${BASE}/`);
				await writeSharedIconSprite(directory);
			},
			"astro:config:setup": ({ injectRoute }) => {
				for (const { entrypoint, pattern } of ROUTES) {
					injectRoute({ entrypoint: `${PAGES_DIRECTORY}/${entrypoint}`, pattern });
				}
			},
		},
	};
};

// Served by GitHub Pages as a project site: https://adbayb.github.io/ma-future-commune/
export default defineConfig({
	base: BASE,
	integrations: [react(), adapterRoutes()],
	site: "https://adbayb.github.io",
	trailingSlash: "always",
});
