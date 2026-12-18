import { Box, Disclosure, Icon } from "@adbayb/design-system";
import type { IconName } from "@adbayb/design-system";

// Same ids and icons as the theme sections of the page.
const THEMES: readonly { id: string; label: string; icon: IconName }[] = [
	{ id: "marche-immobilier", label: "Marché", icon: "box" },
	{ id: "fiscalite-finances", label: "Fiscalité", icon: "calendar" },
	{ id: "construction", label: "Construction", icon: "pencil" },
	{ id: "habitants", label: "Population", icon: "assign" },
	{ id: "services-mobilite", label: "Services", icon: "bolt" },
	{ id: "environnement", label: "Cadre de vie", icon: "droplet" },
	{ id: "securite-risques", label: "Sécurité", icon: "alertOctagon" },
];

// A pill link: the current section is marked `aria-current` by the page script and styled in the layout.
const getLinks = () => {
	return THEMES.map(({ id, label, icon }) => {
		return (
			<Box
				as="a"
				key={id}
				alignItems="center"
				backgroundColor={{ _hover: "backgroundSecondaryHover", base: "none" }}
				borderRadius="full"
				color="foregroundSecondary"
				cursor="pointer"
				data-toc-link=""
				display="inline-flex"
				fontSize="sm"
				fontWeight="medium"
				gap={1.5}
				href={`#${id}`}
				paddingHorizontal={3}
				textDecoration="none"
				transition="fast"
				transitionProperty={["background-color", "color"]}
				unsafe_style={{ height: 32, lineHeight: "20px" }}
			>
				<Icon
					name={icon}
					size={16}
				/>
				{label}
			</Box>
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
			marginBottom={8}
			paddingHorizontal={2}
			paddingVertical={1.5}
			unsafe_style={{ position: "sticky", top: 8, zIndex: 20 }}
		>
			<Box
				alignItems="center"
				data-toc-inline=""
				flexWrap="wrap"
				gap={1}
			>
				{getLinks()}
			</Box>
			<Box data-toc-menu="">
				<Disclosure title="Sommaire">
					<Box
						display="flex"
						flexDirection="column"
						gap={3}
						paddingTop={2}
						unsafe_style={{ maxHeight: "60vh", overflowY: "auto" }}
					>
						{getLinks()}
					</Box>
				</Disclosure>
			</Box>
		</Box>
	);
};
