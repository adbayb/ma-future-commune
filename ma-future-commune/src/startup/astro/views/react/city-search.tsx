import {
	Box,
	Combobox,
	DesignSystemProvider,
	Link,
	Stack,
	Surface,
	Typography,
} from "@adbayb/design-system";
import { useCallback, useEffect, useRef, useState } from "react";
import { toHref } from "./format";
import { SEARCH_ID } from "./home-page";
import { toSearchOptions } from "./search-index";
import type { SearchIndex } from "./search-index";

const MAX_SUGGESTIONS = 30;
const IDLE_LOAD_DELAY_MS = 1000;

type CitySearchProps = {
	baseUrl: string;
	/**
	 * Set when the search is rendered in a pane: its island is a separate React root, so it cannot
	 * inherit the pane.
	 */
	isOnSurface?: boolean;
	options: { label: string; value: string }[];
	placeholder?: string;
};

export const CitySearch = ({
	baseUrl,
	isOnSurface = false,
	options: initialOptions,
	placeholder = "Nom de la commune",
}: CitySearchProps) => {
	const [options, setOptions] = useState(initialOptions);
	const [isLoading, setIsLoading] = useState(true);
	const [isIncomplete, setIsIncomplete] = useState(false);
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
				setIsIncomplete(false);
			} else {
				setIsIncomplete(true);
			}
		} catch {
			// Keep the largest communes: the search still works for them, and the browse page lists all.
			hasRequestedIndex.current = false;
			setIsIncomplete(true);
		}

		setIsLoading(false);
	}, [baseUrl]);

	useEffect(() => {
		const timeout = setTimeout(() => {
			void loadIndex();
		}, IDLE_LOAD_DELAY_MS);

		return () => {
			clearTimeout(timeout);
		};
	}, [loadIndex]);

	const search = (
		<Box id={SEARCH_ID}>
			<Stack
				alignItems="stretch"
				gap={2}
			>
				<Combobox
					id="commune-select"
					accessibilityLabel="Rechercher une commune"
					isLoading={isLoading}
					maxVisibleOptions={MAX_SUGGESTIONS}
					onChange={(href) => {
						// Picking a commune is an explicit choice: go straight to its page.
						globalThis.location.assign(href);
					}}
					onOpen={() => {
						void loadIndex();
					}}
					options={options}
					placeholder={placeholder}
				/>
				{isIncomplete && (
					<Typography
						color="foregroundSecondary"
						variant="caption"
					>
						{
							"La liste complète n’a pas pu être chargée : seules les plus grandes communes sont proposées. "
						}
						<Link href={toHref(baseUrl, "villes/")}>Parcourir toutes les communes</Link>
					</Typography>
				)}
			</Stack>
		</Box>
	);

	return (
		<DesignSystemProvider language="fr">
			{isOnSurface ? <Surface>{search}</Surface> : search}
		</DesignSystemProvider>
	);
};
