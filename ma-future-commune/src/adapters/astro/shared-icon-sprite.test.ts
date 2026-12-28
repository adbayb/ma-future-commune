import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import { shareIcons, SHARED_ICON_SPRITE_FILE, writeSharedIconSprite } from "./shared-icon-sprite";

const icon = (drawing: string) => {
	return `<svg aria-hidden="true" height="16" viewBox="0 0 24 24" width="16">${drawing}</svg>`;
};

describe(shareIcons, () => {
	test("should keep the icons of hydrated islands inline to match the client render", () => {
		const inline = icon('<path d="M2 2"></path>');

		const html = shareIcons(
			`${inline}<astro-island uid="a">${inline}</astro-island>${inline}`,
			"/base/",
		);

		expect(html.match(/<use /gu)).toHaveLength(2);
		expect(html).toContain(`<astro-island uid="a">${inline}</astro-island>`);
	});

	test("should point repeated icons to one sprite entry", async () => {
		const html = shareIcons(
			`${icon('<path d="M1 1"></path>')}<p>text</p>${icon('<path d="M1 1"></path>')}${icon('<path d="M2 2"></path>')}`,
			"/base/",
		);

		const references = Array.from(
			html.matchAll(/href="\/base\/icons\.svg#(i\w+)"/gu),
			(match) => {
				return match[1];
			},
		);

		expect(references).toHaveLength(3);
		expect(new Set(references).size).toBe(2);
		expect(html).not.toContain("<path");

		const directory = await mkdtemp(join(tmpdir(), "icons-"));

		try {
			await writeSharedIconSprite(directory);

			const sprite = await readFile(join(directory, SHARED_ICON_SPRITE_FILE), "utf8");

			expect(sprite).toContain('d="M1 1"');
			expect(sprite).toContain('d="M2 2"');
		} finally {
			await rm(directory, { force: true, recursive: true });
		}
	});

	test("should keep svg elements that are not icons", () => {
		const logo = '<svg viewBox="0 0 1 1"><path d="M0 0"></path></svg>';

		expect(shareIcons(logo, "/base/")).toBe(logo);
	});
});
