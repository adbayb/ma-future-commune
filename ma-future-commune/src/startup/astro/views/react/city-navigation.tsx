import { Box, Link } from "@adbayb/design-system";

const THEMES = [
	{ id: "marche-immobilier", label: "Marché immobilier" },
	{ id: "fiscalite-finances", label: "Fiscalité" },
	{ id: "construction", label: "Construction" },
	{ id: "habitants", label: "Population et société" },
	{ id: "services-mobilite", label: "Services et mobilité" },
	{ id: "environnement", label: "Cadre de vie" },
	{ id: "securite-risques", label: "Sécurité et risques" },
] as const;

const getLinks = () => {
	return THEMES.map(({ id, label }) => {
		return (
			<Link
				key={id}
				hasTrailingIcon={false}
				href={`#${id}`}
			>
				{label}
			</Link>
		);
	});
};

/*
 * Table of contents of the page: plain anchor links, so it works without JavaScript, sticking to the
 * top of the viewport while scrolling. Wide screens list the themes in a row; narrow ones fold them
 * in a "Sommaire" menu (`details`) instead of a row that overflows. The switch is a media query in
 * the layout styles, keyed on the `data-toc-*` attributes; the city page closes the menu on a click.
 */
export const CityNavigation = () => {
	return (
		<Box
			as="nav"
			aria-label="Sommaire de la page"
			backdropFilter="frosted"
			backgroundColor="backgroundSurfaceMatte"
			borderColor="borderPrimary"
			borderRadius="xl"
			borderStyle="solid"
			borderWidth={1}
			marginBottom={4}
			paddingHorizontal={4}
			paddingVertical={2}
			unsafe_style={{ position: "sticky", top: 8, zIndex: 20 }}
		>
			<Box
				alignItems="center"
				data-toc-inline=""
				flexWrap="wrap"
				gap={5}
			>
				{getLinks()}
			</Box>
			<Box
				as="details"
				data-toc-menu=""
			>
				<Box
					as="summary"
					color="foregroundPrimary"
					cursor="pointer"
					fontWeight="semibold"
					paddingVertical={1}
				>
					Sommaire
				</Box>
				<Box
					display="flex"
					flexDirection="column"
					gap={3}
					paddingTop={2}
					unsafe_style={{ maxHeight: "60vh", overflowY: "auto" }}
				>
					{getLinks()}
				</Box>
			</Box>
		</Box>
	);
};
