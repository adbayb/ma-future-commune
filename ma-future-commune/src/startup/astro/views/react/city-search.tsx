import { Box, Combobox } from "@adbayb/design-system";
import { useState } from "react";
import { SEARCH_ID } from "./home-page";

const MAX_SUGGESTIONS = 30;

type CitySearchProps = {
	baseUrl: string;
	options: { label: string; value: string }[];
};

export const CitySearch = ({ baseUrl: _baseUrl, options }: CitySearchProps) => {
	const [selectedCity, setSelectedCity] = useState("");

	return (
		<Box id={SEARCH_ID}>
			<label htmlFor="commune-select">Commune</label>
			<Combobox
				id="commune-select"
				maxVisibleOptions={MAX_SUGGESTIONS}
				onChange={(href) => {
					setSelectedCity(href);
					// Picking a commune is an explicit choice: go straight to its page.
					globalThis.location.assign(href);
				}}
				options={options}
				placeholder="Rechercher une commune"
				value={selectedCity}
			/>
		</Box>
	);
};
