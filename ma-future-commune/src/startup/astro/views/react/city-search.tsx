import { Box, Combobox } from "@adbayb/design-system";
import { useState } from "react";
import { toHref } from "./format";
import { SEARCH_FORM_ID, SEARCH_INPUT_NAME } from "./home-page";
import { SubmitButton } from "./submit-button";

type CitySearchProps = {
	baseUrl: string;
	options: { label: string; value: string }[];
};

export const CitySearch = ({ baseUrl, options }: CitySearchProps) => {
	const [selectedCity, setSelectedCity] = useState("");

	return (
		<Box
			as="form"
			id={SEARCH_FORM_ID}
			action={toHref(baseUrl, "villes/")}
			alignItems="flex-end"
			display="flex"
			flexWrap="wrap"
			gap={3}
			method="get"
			onInput={(event) => {
				if (
					event.target instanceof HTMLInputElement &&
					event.target.id === "commune-select"
				) {
					setSelectedCity("");
				}
			}}
		>
			<Box
				flexBasis="20rem"
				flexGrow={1}
			>
				<label htmlFor="commune-select">Commune</label>
				<Combobox
					id="commune-select"
					name={SEARCH_INPUT_NAME}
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
			<SubmitButton>Voir la commune</SubmitButton>
		</Box>
	);
};
