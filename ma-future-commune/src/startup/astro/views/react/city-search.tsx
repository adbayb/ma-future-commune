import { Box, Combobox, DesignSystemProvider } from "@adbayb/design-system";
import { useCallback, useEffect, useRef, useState } from "react";
import { toHref } from "./format";
import { SEARCH_ID } from "./home-page";
import { toSearchOptions } from "./search-index";
import type { SearchIndex } from "./search-index";

const MAX_SUGGESTIONS = 30;
const IDLE_LOAD_DELAY_MS = 1000;

// The card eyebrow already names the field: keep the label for assistive technologies only.
const VISUALLY_HIDDEN = {
	border: 0,
	clip: "rect(0 0 0 0)",
	height: 1,
	margin: -1,
	overflow: "hidden",
	padding: 0,
	position: "absolute",
	whiteSpace: "nowrap",
	width: 1,
} as const;

type CitySearchProps = {
	baseUrl: string;
	options: { label: string; value: string }[];
	placeholder?: string;
	/**
	 * Fetch the full index once the browser is idle (home) rather than on first focus only (city
	 * pages).
	 */
	shouldLoadWhenIdle?: boolean;
};

export const CitySearch = ({
	baseUrl,
	options: initialOptions,
	placeholder = "Nom de la commune, par exemple Nantes",
	shouldLoadWhenIdle = true,
}: CitySearchProps) => {
	const [options, setOptions] = useState(initialOptions);
	const [selectedCity, setSelectedCity] = useState("");
	const hasRequestedIndex = useRef(false);

	/*
	 * Only the largest communes are rendered with the page: the rest is fetched once, as soon as the
	 * browser is idle or the field gets focus, whichever comes first.
	 */
	const loadIndex = useCallback(async () => {
		if (hasRequestedIndex.current) {
			return;
		}

		hasRequestedIndex.current = true;

		try {
			const response = await fetch(toHref(baseUrl, "search-index.json"));
			const index = (await response.json()) as unknown;

			if (response.ok && Array.isArray(index)) {
				setOptions(toSearchOptions(index as SearchIndex, baseUrl));
			}
		} catch {
			// Keep the largest communes: the search still works for them, and the browse page lists all.
			hasRequestedIndex.current = false;
		}
	}, [baseUrl]);

	useEffect(() => {
		if (!shouldLoadWhenIdle) {
			return;
		}

		const timeout = setTimeout(() => {
			void loadIndex();
		}, IDLE_LOAD_DELAY_MS);

		return () => {
			clearTimeout(timeout);
		};
	}, [loadIndex, shouldLoadWhenIdle]);

	return (
		<DesignSystemProvider language="fr">
			<Box
				id={SEARCH_ID}
				onFocus={() => {
					void loadIndex();
				}}
			>
				<label
					htmlFor="commune-select"
					style={VISUALLY_HIDDEN}
				>
					Rechercher une commune
				</label>
				<Combobox
					id="commune-select"
					maxVisibleOptions={MAX_SUGGESTIONS}
					onChange={(href) => {
						setSelectedCity(href);
						// Picking a commune is an explicit choice: go straight to its page.
						globalThis.location.assign(href);
					}}
					options={options}
					placeholder={placeholder}
					value={selectedCity}
				/>
			</Box>
		</DesignSystemProvider>
	);
};
