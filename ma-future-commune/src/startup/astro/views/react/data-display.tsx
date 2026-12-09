import { Box, Icon, Link, Typography } from "@adbayb/design-system";
import type { IconName } from "@adbayb/design-system";
import type { ReactNode } from "react";

export const UNAVAILABLE_LABEL = "Donnée indisponible";

type KeyFigureProps = {
	children?: ReactNode;
	label: string;
	hint?: string | undefined;
	icon: IconName;
	value: string | undefined;
};

export const KeyFigure = ({ children, label, hint, icon, value }: KeyFigureProps) => {
	if (value === undefined) {
		return;
	}

	return (
		<FigureCard
			label={label}
			icon={icon}
		>
			<Box
				as="p"
				color="foregroundPrimary"
				fontFamily="display"
				fontSize="2xl"
				fontWeight="bold"
				lineHeight="tight"
			>
				{value}
			</Box>
			{hint !== undefined && <Typography variant="caption">{hint}</Typography>}
			{children}
		</FigureCard>
	);
};

export const FigureCard = ({
	children,
	label,
	icon,
}: {
	children: ReactNode;
	label: string;
	icon?: IconName;
}) => {
	return (
		<Box
			backgroundColor="backgroundSurface"
			borderColor="borderSecondary"
			borderRadius="2xl"
			borderStyle="solid"
			borderWidth={2}
			gap={3}
			paddingHorizontal={4}
			paddingVertical={3.5}
			unsafe_style={{ display: "grid", gridRow: "span 2", gridTemplateRows: "subgrid" }}
		>
			<Box
				alignItems="center"
				display="flex"
				gap={2}
			>
				{icon !== undefined && (
					<Box
						color="foregroundAccent"
						display="inline-flex"
						lineHeight="none"
					>
						<Icon
							name={icon}
							size={16}
						/>
					</Box>
				)}
				<Box
					as="p"
					color="foregroundSecondary"
					fontFamily="mono"
					fontSize="xs"
					fontWeight="bold"
					letterSpacing="0.06em"
					lineHeight="tight"
					textTransform="uppercase"
				>
					{label}
				</Box>
			</Box>
			<Box
				display="flex"
				flexDirection="column"
				gap={3}
			>
				{children}
			</Box>
		</Box>
	);
};

type DataSectionProps = {
	/** `undefined` renders the unavailable state instead of the children. */
	children: ReactNode | undefined;
	/** Anchor of the section, for in-page links. */
	id: string;
	title: string;
	description: string;
	icon: IconName;
	sources?: readonly { label: string; href: string }[];
};

export const DataSection = ({
	children,
	id,
	title,
	description,
	icon,
	sources,
}: DataSectionProps) => {
	return (
		<Box
			as="section"
			id={id}
			display="flex"
			flexDirection="column"
			gap={5}
		>
			<Box
				display="flex"
				flexDirection="column"
				gap={3}
			>
				<Box
					alignItems="center"
					display="flex"
					gap={2}
				>
					<Box color="foregroundAccent">
						<Icon
							name={icon}
							size={20}
						/>
					</Box>
					<Typography variant="subTitle">{title}</Typography>
				</Box>
				{/* A readable line length: the description would otherwise span the whole page. */}
				<Box maxWidth="44rem">
					<Typography variant="body">{description}</Typography>
				</Box>
			</Box>
			{children === undefined || children === null || children === false ? (
				<Typography variant="caption">{UNAVAILABLE_LABEL}</Typography>
			) : (
				children
			)}
			{sources !== undefined && <SourceLinks sources={sources} />}
		</Box>
	);
};

const SourceLinks = ({ sources }: { sources: readonly { label: string; href: string }[] }) => {
	return (
		<Box
			alignItems="flex-start"
			display="flex"
			flexWrap="wrap"
			gap={2}
		>
			<Typography variant="caption">Sources :</Typography>
			{sources.map((source) => {
				return (
					<Link
						key={source.href}
						href={source.href}
						isExternal
					>
						{source.label}
					</Link>
				);
			})}
		</Box>
	);
};
