import { createHash } from "node:crypto";
import { gzipSync } from "node:zlib";
import { parse, serialize } from "parse5";
import type { DefaultTreeAdapterTypes } from "parse5";

type Parent = DefaultTreeAdapterTypes.ParentNode;

const VIEW_BOX = /viewBox="([\d. -]+)"/u;
const INNER_ID = /\bid=/u;
const SCRIPT = /<script\b/iu;

/*
 * Hides the compact fallback while the full page is being restored, so the browser never paints
 * both: the inline script runs before the first paint, and `city-view.js` removes the class when
 * restoration fails. Without JavaScript or `DecompressionStream`, the class is never added and the
 * readable fallback stays visible. The preload starts the download before the deferred script runs
 * (`crossorigin` matches the script's `fetch`, so the response is reused).
 */
const RESTORATION_HEAD =
	'<script>"DecompressionStream"in globalThis&&document.documentElement.classList.add("is-restoring")</script>' +
	'<link rel="preload" href="page.html.gz" as="fetch" crossorigin>' +
	'<link rel="stylesheet" href="../../compact-city.css">' +
	'<script defer src="../../city-view.js"></script></head>';

/**
 * Keep a complete, readable HTML fallback and compress the original presentation.
 *
 * @param html - Generated city page.
 * @returns The fallback HTML and compressed original.
 */
export const compactCityPage = (html: string) => {
	if (SCRIPT.test(html)) {
		throw new Error("City page scripts cannot be restored by the compact presentation");
	}

	const document = parse(html);
	const styles = new Map<string, string>();
	const icons = new Map<string, string>();

	compactChildren(document);

	const fallback = serialize(document).replace("</head>", RESTORATION_HEAD);

	const enhanced = html
		.replaceAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gu, (_match, css: string) => {
			const hash = getHash(css);

			styles.set(hash, css);

			return `<link rel="stylesheet" href="../../city-styles/${hash}.css">`;
		})
		.replaceAll(
			/<svg\b([^>]*)>([\s\S]*?)<\/svg>/gu,
			(match, attributes: string, content: string) => {
				const viewBox = VIEW_BOX.exec(attributes)?.[1];

				if (viewBox === undefined || INNER_ID.test(content)) {
					return match;
				}

				const hash = getHash(`${viewBox}:${content}`);

				icons.set(hash, `<symbol id="${hash}" viewBox="${viewBox}">${content}</symbol>`);

				return `<svg${attributes}><use href="../../city-icons.svg#${hash}"></use></svg>`;
			},
		);

	return { fallback, icons, original: gzipSync(enhanced, { level: 9 }), styles };
};

const getHash = (value: string) => {
	return createHash("sha256").update(value).digest("hex").slice(0, 20);
};

const compactChildren = (parent: Parent) => {
	parent.childNodes = parent.childNodes.filter((node) => {
		return !["script", "style", "svg"].includes(node.nodeName);
	});

	const children: DefaultTreeAdapterTypes.ChildNode[] = [];

	for (const node of parent.childNodes) {
		if ("attrs" in node) {
			node.attrs = node.attrs.filter(({ name }) => {
				return name !== "class" && name !== "style" && !name.startsWith("data-");
			});
		}

		if ("childNodes" in node) {
			compactChildren(node);
		}

		if (
			(node.nodeName === "div" || node.nodeName === "span") &&
			"attrs" in node &&
			node.attrs.length === 0 &&
			"childNodes" in node
		) {
			for (const child of node.childNodes) {
				child.parentNode = parent;
				children.push(child);
			}
		} else {
			children.push(node);
		}
	}

	parent.childNodes = children;
};
