import { fileURLToPath } from "node:url";
import react from "@astrojs/react";
import type { AstroIntegration, AstroUserConfig } from "astro";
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

/*
 * Hydrated islands run the design system, which injects its `@font-face` at runtime with a URL
 * relative to the page (`InterTightVariable.woff2`): it 404s on nested pages (`/ville/<slug>/`).
 * Make it absolute with the base path.
 */
type VitePlugin = NonNullable<NonNullable<AstroUserConfig["vite"]>["plugins"]>[number];

const absoluteFontUrls = (): VitePlugin => {
	return {
		name: "absolute-font-urls",
		transform(code, id) {
			if (!id.includes("design-system")) {
				return undefined;
			}

			return code.replaceAll(
				/(url\(\\?["']?)((?:InterTight|Geist)Variable\.woff2)/gu,
				`$1${BASE}/$2`,
			);
		},
	};
};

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
	vite: { plugins: [absoluteFontUrls()] },
});
