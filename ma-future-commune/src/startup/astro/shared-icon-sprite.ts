import { createHash } from "node:crypto";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";

export const SHARED_ICON_SPRITE_FILE = "icons.svg";

const ICONS = Symbol.for("ma-future-commune.icons");
const ICON_PATTERN = /<svg\b([^>]*\baria-hidden="true"[^>]*)>((?:(?!<svg\b)[\s\S])*?)<\/svg>/gu;
const ID_LENGTH = 10;

type SharedGlobal = typeof globalThis & { [ICONS]?: Map<string, string> };

const getIcons = () => {
	const shared = globalThis as SharedGlobal;

	shared[ICONS] ??= new Map();

	return shared[ICONS];
};

/**
 * Replace the drawing of every inline icon by a reference to the shared sprite. The design system
 * inlines each icon where it is used, so a page repeats the same drawings many times and the 35,000
 * pages repeat them again.
 *
 * @param html - Rendered page body.
 * @param baseUrl - Site base path ending with a slash.
 * @returns The HTML whose icons point to the sprite.
 */
export const shareIcons = (html: string, baseUrl: string) => {
	const icons = getIcons();

	return html.replaceAll(ICON_PATTERN, (_match, attributes: string, drawing: string) => {
		const id = `i${createHash("sha1").update(drawing).digest("hex").slice(0, ID_LENGTH)}`;

		icons.set(id, drawing);

		return `<svg${attributes}><use href="${baseUrl}${SHARED_ICON_SPRITE_FILE}#${id}"/></svg>`;
	});
};

/**
 * Write the sprite holding every icon referenced by the rendered pages.
 *
 * @param directory - Build output directory.
 */
export const writeSharedIconSprite = async (directory: string) => {
	const groups = Array.from(getIcons(), ([id, drawing]) => {
		return `<g id="${id}">${drawing}</g>`;
	});

	await writeFile(
		join(directory, SHARED_ICON_SPRITE_FILE),
		`<svg xmlns="http://www.w3.org/2000/svg">${groups.join("")}</svg>`,
	);
};
