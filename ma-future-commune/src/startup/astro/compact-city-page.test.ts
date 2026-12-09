import { gunzipSync } from "node:zlib";
import { describe, expect, test } from "vitest";
import { compactCityPage } from "./compact-city-page";

describe("compact city page", () => {
	test("should preserve readable information and links without JavaScript", () => {
		const html =
			'<!doctype html><html><head><title>Nantes</title><style>.x{color:red}</style></head><body><main><section id="taxes"><h1>Nantes</h1><p class="x">Taxe : 42 %</p><a href="/source">Source</a><svg><path d="M0 0"></path></svg></section></main></body></html>';

		const output = compactCityPage(html);

		expect(output.fallback).toContain('<section id="taxes">');
		expect(output.fallback).toContain("Taxe : 42 %");
		expect(output.fallback).toContain('<a href="/source">Source</a>');
		expect(output.fallback).not.toContain("<svg");
		expect(output.fallback).not.toContain(".x{color:red}");
		expect(gunzipSync(output.original).toString()).toContain("Taxe : 42 %");
		expect(output.styles.size).toBe(1);
	});

	test("should hide the fallback only while the full page is being restored", () => {
		const { fallback } = compactCityPage(
			"<html><head></head><body><h1>Nantes</h1></body></html>",
		);

		expect(fallback).toContain('classList.add("is-restoring")');

		expect(fallback).toContain(
			'<link rel="preload" href="page.html.gz" as="fetch" crossorigin>',
		);

		expect(fallback.indexOf("is-restoring")).toBeLessThan(fallback.indexOf("compact-city.css"));
	});

	test("should share styles and icons in the restored page", () => {
		const output = compactCityPage(
			'<html><head><style>.x{color:red}</style></head><body><svg viewBox="0 0 24 24"><path d="M0 0"></path></svg></body></html>',
		);

		const enhanced = gunzipSync(output.original).toString();
		const [styleId] = output.styles.keys();
		const [iconId] = output.icons.keys();

		expect(enhanced).toContain(`href="../../city-styles/${styleId}.css"`);
		expect(enhanced).toContain(`href="../../city-icons.svg#${iconId}"`);
		expect([...output.icons.values()][0]).toContain(`<symbol id="${iconId}"`);
	});

	test("should reject scripts that cannot be restored", () => {
		expect(() => {
			return compactCityPage("<html><body><script>1</script></body></html>");
		}).toThrow("City page scripts cannot be restored");
	});
});
