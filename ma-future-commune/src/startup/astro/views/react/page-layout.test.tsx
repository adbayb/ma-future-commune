import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, test } from "vitest";
import { PageLayout } from "./page-layout";

describe("page footer", () => {
	test("should show the snapshot export date separately from source years", () => {
		const html = renderToStaticMarkup(
			<PageLayout
				baseUrl="/"
				isDemoData={false}
				snapshotExportedAt="2026-01-02T03:04:05.000Z"
			>
				<p>Contenu</p>
			</PageLayout>,
		);

		expect(html).toContain("Données exportées le 2 janvier 2026");
		expect(html).toContain("Les années de référence varient selon les sources.");
	});

	test("should state that visits are counted anonymously without cookies", () => {
		const html = renderToStaticMarkup(
			<PageLayout
				baseUrl="/"
				isDemoData={false}
			>
				<p>Contenu</p>
			</PageLayout>,
		);

		expect(html).toContain("Les visites sont comptées de façon anonyme");
		expect(html).toContain("sans cookie ni donnée personnelle");
	});

	test("should invite visitors to contribute on GitHub", () => {
		const html = renderToStaticMarkup(
			<PageLayout
				baseUrl="/"
				isDemoData={false}
			>
				<p>Contenu</p>
			</PageLayout>,
		);

		expect(html).toContain("Ce projet est ouvert aux contributions");
		expect(html).toContain('href="https://github.com/adbayb/ma-future-commune"');
		expect(html).toContain('rel="noopener noreferrer"');
	});
});
