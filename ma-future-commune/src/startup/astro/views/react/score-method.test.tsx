import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, test } from "vitest";
import { SCORE_PROFILES, ScoreMethod } from "./score-method";

describe(ScoreMethod, () => {
	test("should weigh each profile on a total of 100", () => {
		for (const { id, criteria } of SCORE_PROFILES) {
			const total = criteria.reduce((sum, [, weight]) => {
				return sum + weight;
			}, 0);

			expect({ id, total }).toStrictEqual({ id, total: 100 });
		}
	});

	test("should describe one section per profile, with the bands and the limits", () => {
		const html = renderToStaticMarkup(<ScoreMethod baseUrl="/" />);

		for (const id of [
			"lecture",
			"acheteur",
			"locataire",
			"investisseur",
			"donnees",
			"limites",
		]) {
			expect(html).toContain(`id="${id}"`);
		}

		expect(html).toContain("Rendement locatif brut");
		expect(html).toContain("Très favorable");
		expect(html).toContain('href="/villes/"');
	});
});
