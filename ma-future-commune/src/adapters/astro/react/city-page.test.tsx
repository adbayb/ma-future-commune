import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, test, vi } from "vitest";
import type { GetCityProfilesPort } from "../../../hexagon";
import { CityPage } from "./city-page";
import { DATA_SOURCES } from "./data-sources";
import { computeNationalMedians } from "./national-medians";

type CityProfileOutput = Awaited<ReturnType<GetCityProfilesPort["getCityProfiles"]>>[number];

const getNantes = (profiles: readonly CityProfileOutput[]) => {
	const profile = profiles.find((city) => {
		return city.code === "44109";
	});

	if (profile === undefined) {
		throw new Error("Missing Nantes sample");
	}

	return profile;
};

const getVersailles = (profiles: readonly CityProfileOutput[]) => {
	const profile = profiles.find((city) => {
		return city.code === "78646";
	});

	if (profile === undefined) {
		throw new Error("Missing Versailles sample");
	}

	return profile;
};

describe(CityPage, () => {
	afterEach(() => {
		vi.unstubAllEnvs();
		vi.resetModules();
	});

	test("should showcase a complete city page using demo data", async () => {
		vi.stubEnv("DATA_SOURCE", "fake");

		const { getCityProfiles } = await import("../../../hosts/astro/index");
		const profile = getVersailles(await getCityProfiles());

		const html = renderToStaticMarkup(
			<CityPage
				baseUrl="/"
				isDemoData
				profile={profile}
			/>,
		);

		expect(profile.benchmark.scores.buyer.coverage).toBeTypeOf("number");
		expect(profile.benchmark.burglaryComparison?.peerCount).toBe(10);
		expect(profile.benchmark.taxComparison?.peerCount).toBe(10);
		// The demo communes are numerous enough to publish a score for each persona.
		expect(html).toContain("Score acheteur");
		expect(html).toContain("Score locataire");
		expect(html).toContain("Score investisseur");
		expect(html).toContain("Projets de stations");
		expect(html).toContain("Phénomène reconnu");
		// Hazards share one kind of card, with their level in the footer, and the age structure shows.
		expect(html).toContain("Potentiel radon");
		expect(html).toContain("Carte des risques");
		expect(html).toContain("Répartition par âge");
		expect(html).toContain("Indice de jeunesse");
		expect(html).not.toContain("Voir les événements reconnus");
		expect(html).not.toContain("Donnée indisponible");
	});

	test("should link to the selected commune's residents' reviews", async () => {
		vi.stubEnv("DATA_SOURCE", "fake");

		const { getCityProfiles } = await import("../../../hosts/astro/index");
		const profiles = await getCityProfiles();
		const profile = getNantes(profiles);

		const html = renderToStaticMarkup(
			<CityPage
				baseUrl="/"
				isDemoData
				profile={profile}
			/>,
		);

		expect(html).toContain('href="https://www.ville-ideale.fr/nantes_44109"');

		expect(html).toMatch(
			/Avis des habitants[\s\S]*?Ville Idéale[\s\S]*?Avis volontaires et subjectifs/u,
		);
	});

	test("should display decorative icons beside theme headings", async () => {
		vi.stubEnv("DATA_SOURCE", "fake");

		const { getCityProfiles } = await import("../../../hosts/astro/index");
		const profile = getNantes(await getCityProfiles());

		const html = renderToStaticMarkup(
			<CityPage
				baseUrl="/"
				isDemoData
				profile={profile}
			/>,
		);

		for (const id of [
			"marche-immobilier",
			"fiscalite-finances",
			"construction",
			"habitants",
			"services-mobilite",
			"environnement",
			"securite-risques",
		]) {
			const start = html.indexOf(`id="${id}"`);

			expect(start).toBeGreaterThan(0);

			// The icon is rendered right before the heading carrying the anchor.
			const iconStart = html.lastIndexOf('<svg aria-hidden="true"', start);

			expect(iconStart).toBeGreaterThan(0);
			expect(html.slice(iconStart, start)).not.toContain("</h");
		}
	});

	test("should keep the persona scores and three priority figures in the overview and retain population details", async () => {
		vi.stubEnv("DATA_SOURCE", "fake");

		const { getCityProfiles } = await import("../../../hosts/astro/index");
		const profile = getNantes(await getCityProfiles());

		const html = renderToStaticMarkup(
			<CityPage
				baseUrl="/"
				isDemoData
				profile={{
					...profile,
					benchmark: {
						...profile.benchmark,
						scores: {
							...profile.benchmark.scores,
							buyer: { coverage: 100, score: 70 },
							investor: { coverage: 100, score: 64 },
							tenant: { coverage: 100, score: 82 },
						},
					},
					housing: undefined,
					populationTrend: undefined,
				}}
			/>,
		);

		const overview = html.slice(0, html.indexOf('id="marche-immobilier"'));

		const population = html.slice(
			html.indexOf('id="population-logement"'),
			html.indexOf('id="revenus"'),
		);

		// 70, 64 and 82 fall in the "average", "weak" and "favorable" bands.
		expect(overview).toContain("Moyen");
		expect(overview).toContain("Peu favorable");
		expect(overview).toContain("Favorable");
		expect(overview).toContain("Score acheteur");
		expect(overview).toContain("Score locataire");
		expect(overview).toContain("Score investisseur");
		expect(overview).toContain('href="/score/"');
		expect(overview).toContain("Cambriolages de logement");
		expect(overview).toContain("Prix médian d&#x27;un terrain");
		expect(overview).toContain("Taxe foncière (bâti)");
		expect(overview).not.toContain("Population</p>");
		expect(overview).not.toContain("Densité");
		expect(overview).not.toContain("Niveau de vie médian");
		expect(overview).not.toContain("Taux de chômage");
		expect(population).toContain("Population");
		expect(population).toContain("Densité");
		expect(population).toContain("km²");
	});

	test("should hide the score link when no score is available", async () => {
		vi.stubEnv("DATA_SOURCE", "fake");

		const { getCityProfiles } = await import("../../../hosts/astro/index");
		const profile = getNantes(await getCityProfiles());

		const html = renderToStaticMarkup(
			<CityPage
				baseUrl="/"
				isDemoData
				profile={{
					...profile,
					benchmark: {
						...profile.benchmark,
						scores: {
							buyer: { coverage: undefined, score: undefined },
							investor: { coverage: undefined, score: undefined },
							tenant: { coverage: undefined, score: undefined },
						},
					},
				}}
			/>,
		);

		expect(html).not.toContain("Comprendre le calcul");
		expect(html).toContain("Avis volontaires et subjectifs");
	});

	test("should highlight the burglary rate and retain the recorded count as context", async () => {
		vi.stubEnv("DATA_SOURCE", "fake");

		const { getCityProfiles } = await import("../../../hosts/astro/index");
		const profile = getNantes(await getCityProfiles());

		const html = renderToStaticMarkup(
			<CityPage
				baseUrl="/"
				isDemoData
				profile={profile}
			/>,
		);

		const overview = html.slice(0, html.indexOf('id="marche-immobilier"'));

		expect(overview).toContain(">6,3 / 1 000<");
		expect(overview).toContain("Pour 1 000 logements");

		expect(overview).toContain(
			`${new Intl.NumberFormat("fr-FR").format(1227)} faits enregistrés`,
		);
	});

	test.each([
		{
			expected: /Cambriolages de logement[\s\S]*?>0 \/ 1 000<[\s\S]*?0 faits enregistrés/u,
			rate: 0,
		},
		{ expected: /^(?![\s\S]*Cambriolages de logement)/u, rate: undefined },
	])(
		"should show the burglary card only when rate $rate is available",
		async ({ expected, rate }) => {
			vi.stubEnv("DATA_SOURCE", "fake");

			const { getCityProfiles } = await import("../../../hosts/astro/index");
			const profile = getNantes(await getCityProfiles());

			const html = renderToStaticMarkup(
				<CityPage
					baseUrl="/"
					isDemoData
					profile={{
						...profile,
						crime: {
							offences: [
								{
									label: "Cambriolages de logement",
									count: 0,
									ratePerThousand: rate,
								},
							],
							year: 2025,
						},
					}}
				/>,
			);

			const overview = html.slice(0, html.indexOf('id="marche-immobilier"'));

			expect(overview).toMatch(expected);
		},
	);

	test("should display section sources separately from figures and tables", async () => {
		vi.stubEnv("DATA_SOURCE", "fake");

		const { getCityProfiles } = await import("../../../hosts/astro/index");
		const profile = getNantes(await getCityProfiles());

		const html = renderToStaticMarkup(
			<CityPage
				baseUrl="/"
				isDemoData
				profile={profile}
			/>,
		);

		// The risks section also links to the Géorisques map of the commune.
		for (const { id, linkCount, next, source } of [
			{ id: "fiscalite", linkCount: 1, next: 'id="finances"', source: DATA_SOURCES.taxes },
			{ id: "revenus", linkCount: 1, next: 'id="education"', source: DATA_SOURCES.insee },
			{ id: "risques", linkCount: 2, next: "<footer", source: DATA_SOURCES.risks },
			{
				id: "election",
				linkCount: 1,
				next: 'id="services-mobilite"',
				source: DATA_SOURCES.presidentialElection,
			},
		]) {
			const start = html.indexOf(`id="${id}"`);
			const end = html.indexOf(next, start);
			const section = html.slice(start, end);

			expect(start).toBeGreaterThanOrEqual(0);
			expect(end).toBeGreaterThan(start);
			expect(section.match(/<a\b/gu)).toHaveLength(linkCount);
			expect(section).toContain(`href="${source.replaceAll("&", "&amp;")}"`);
		}

		expect(html).toContain(
			"agdvp.brgm.fr/#/context/georisques_global?center=-1.5534,47.2173&amp;zoom=12",
		);

		expect(html).toContain("Carte des risques");
		expect(html).not.toContain('id="sources"');
		expect(html.slice(0, html.indexOf('id="marche-immobilier"'))).not.toContain("Sources :");

		const populationSection = html.slice(
			html.indexOf('id="population-logement"'),
			html.indexOf('id="revenus"'),
		);

		expect(populationSection).toContain(`href="${DATA_SOURCES.cities}"`);
	});

	test("should show the living-conditions sections of a commune with data and drop the unpublished ones", async () => {
		vi.stubEnv("DATA_SOURCE", "fake");

		const { getCityProfiles } = await import("../../../hosts/astro/index");
		const profile = getNantes(await getCityProfiles());

		const html = renderToStaticMarkup(
			<CityPage
				baseUrl="/"
				isDemoData
				profile={{ ...profile, airQuality: undefined }}
			/>,
		);

		for (const id of [
			"deplacements",
			"sante",
			"energie-construction",
			"finances",
			"cadre-de-vie",
			"bruit",
			"election",
		]) {
			expect(html).toContain(`id="${id}"`);
		}

		expect(html).toContain("Capacité de désendettement");
		expect(html).toContain("Passoires thermiques");
		expect(html).toContain("Emmanuel MACRON");
		expect(html).not.toContain("Jours d&#x27;air mauvais");
	});

	test("should retain the source when a section has no data", async () => {
		vi.stubEnv("DATA_SOURCE", "fake");

		const { getCityProfiles } = await import("../../../hosts/astro/index");
		const profile = getNantes(await getCityProfiles());

		const html = renderToStaticMarkup(
			<CityPage
				baseUrl="/"
				isDemoData
				profile={{ ...profile, naturalRisks: undefined }}
			/>,
		);

		const section = html.slice(html.indexOf('id="risques"'));

		expect(section).toContain("Donnée indisponible");
		expect(section).toContain(`href="${DATA_SOURCES.risks}"`);
	});

	test("should hide missing figures while retaining zero values", async () => {
		vi.stubEnv("DATA_SOURCE", "fake");

		const { getCityProfiles } = await import("../../../hosts/astro/index");
		const profile = getNantes(await getCityProfiles());

		const html = renderToStaticMarkup(
			<CityPage
				baseUrl="/"
				isDemoData
				profile={{
					...profile,
					employment: undefined,
					income: { medianLivingStandard: undefined, povertyRate: 0, year: 2024 },
				}}
			/>,
		);

		const section = html.slice(html.indexOf('id="revenus"'), html.indexOf('id="education"'));

		expect(section).not.toContain("Niveau de vie médian");
		expect(section).not.toContain("Taux de chômage");
		expect(section).toContain("Taux de pauvreté");
		expect(section).toContain("0 %");
		expect(section).not.toContain("Donnée indisponible");
	});

	test("should show an unavailable message when a section has no displayable figures", async () => {
		vi.stubEnv("DATA_SOURCE", "fake");

		const { getCityProfiles } = await import("../../../hosts/astro/index");
		const profile = getNantes(await getCityProfiles());

		const html = renderToStaticMarkup(
			<CityPage
				baseUrl="/"
				isDemoData
				profile={{
					...profile,
					developmentTax: undefined,
					employment: undefined,
					housingZone: undefined,
					income: { medianLivingStandard: undefined, povertyRate: undefined, year: 2024 },
					landPrices: undefined,
					planningDocument: undefined,
					realEstate: {
						apartments: undefined,
						history: [],
						houses: undefined,
						year: 2024,
					},
					rents: undefined,
				}}
			/>,
		);

		for (const [id, next] of [
			["immobilier", "evolution-prix"],
			["construire", "energie-construction"],
			["revenus", "education"],
		]) {
			const section = html.slice(html.indexOf(`id="${id}"`), html.indexOf(`id="${next}"`));

			expect(section).toContain("Donnée indisponible");
		}
	});

	test("should omit unavailable risk cards without hiding a zero event count", async () => {
		vi.stubEnv("DATA_SOURCE", "fake");

		const { getCityProfiles } = await import("../../../hosts/astro/index");
		const profile = getNantes(await getCityProfiles());

		const html = renderToStaticMarkup(
			<CityPage
				baseUrl="/"
				isDemoData
				profile={{
					...profile,
					naturalRisks: {
						clayShrinkSwellExposure: undefined,
						hazards: [],
						naturalDisasterCount: 0,
						naturalDisasterEvents: [],
						radonPotential: undefined,
						seismicZone: undefined,
					},
				}}
			/>,
		);

		const section = html.slice(html.indexOf('id="risques"'));

		expect(section).not.toContain("Potentiel radon");
		expect(section).not.toContain("Retrait-gonflement des argiles");
		expect(section).not.toContain("Sismicité");
		expect(section).toContain("Catastrophes naturelles");
		expect(section).toContain(">0<");
		expect(section).toContain("Aucun risque majeur recensé.");
	});

	test("should group the data in themes reachable from a table of contents", async () => {
		vi.stubEnv("DATA_SOURCE", "fake");

		const { getCityProfiles } = await import("../../../hosts/astro/index");
		const profile = getNantes(await getCityProfiles());

		const html = renderToStaticMarkup(
			<CityPage
				baseUrl="/"
				isDemoData
				profile={profile}
			/>,
		);

		const themes = [
			"marche-immobilier",
			"fiscalite-finances",
			"construction",
			"habitants",
			"services-mobilite",
			"environnement",
			"securite-risques",
		];

		expect(html).toContain('aria-label="Sommaire de la page"');
		expect(html.match(/<section[^>]*\sid="/gu)).toHaveLength(themes.length);

		for (const theme of themes) {
			expect(html).toContain(`href="#${theme}"`);
			expect(html).toContain(`id="${theme}"`);
		}
	});

	test("should place figures against the national median", async () => {
		vi.stubEnv("DATA_SOURCE", "fake");

		const { getCityProfiles } = await import("../../../hosts/astro/index");
		const profile = getNantes(await getCityProfiles());
		const profiles = await getCityProfiles();

		const html = renderToStaticMarkup(
			<CityPage
				baseUrl="/"
				isDemoData
				nationalMedians={computeNationalMedians(profiles)}
				profile={profile}
			/>,
		);

		expect(html).toContain("médiane ");
		expect(html).toMatch(/(favorable|défavorable)/u);
	});

	test("should show the evolution of prices and rents", async () => {
		vi.stubEnv("DATA_SOURCE", "fake");

		const { getCityProfiles } = await import("../../../hosts/astro/index");
		const profile = getNantes(await getCityProfiles());

		const html = renderToStaticMarkup(
			<CityPage
				baseUrl="/"
				isDemoData
				profile={profile}
			/>,
		);

		const section = html.slice(
			html.indexOf('id="evolution-prix"'),
			html.indexOf('id="fiscalite-finances"'),
		);

		expect(section).toContain("Prix des maisons");
		expect(section).toContain("Loyer des appartements");
		expect(section).toContain("2020");
	});
});
