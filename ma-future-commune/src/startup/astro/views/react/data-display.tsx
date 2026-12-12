import { Badge, Box, Card, Icon, Link, Section, Stack, Typography } from "@adbayb/design-system";
import type { IconName } from "@adbayb/design-system";
import type { ReactNode } from "react";
import { SCORE_BANDS } from "./score-bands";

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
		<Card
			label={label}
			icon={icon}
		>
			<Typography variant="subTitle">{value}</Typography>
			{hint !== undefined && <Typography variant="caption">{hint}</Typography>}
			{children}
		</Card>
	);
};

type ScoreFigureProps = {
	label: string;
	hint: string;
	icon: IconName;
	score: number | undefined;
};

/*
 * A key figure whose band badge stays at the bottom edge, so that it lines up across a row of
 * cards, while the value and its description stay under the label. `Card` pins either its whole
 * content or nothing, hence this composition of the same design tokens.
 */
export const ScoreFigure = ({ label, hint, icon, score }: ScoreFigureProps) => {
	const band =
		score === undefined
			? undefined
			: SCORE_BANDS.find(({ minimum }) => {
					return score >= minimum;
				});

	if (score === undefined) {
		return;
	}

	return (
		<Box
			backdropFilter="frosted"
			backgroundColor="backgroundSurface"
			borderColor="borderPrimary"
			borderRadius="2xl"
			borderStyle="solid"
			borderWidth={1}
			boxShadow="raised"
			display="flex"
			flexDirection="column"
			gap={3}
			minHeight="100%"
			paddingHorizontal={4}
			paddingVertical={3.5}
			width="100%"
		>
			<Box
				alignItems="center"
				display="flex"
				gap={2}
			>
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
				<Box
					as="p"
					color="foregroundSecondary"
					fontSize="xs"
					fontWeight="medium"
					letterSpacing="0.3em"
					lineHeight="tight"
					textTransform="uppercase"
				>
					{label}
				</Box>
			</Box>
			<Typography variant="subTitle">{`${score} / 100`}</Typography>
			<Typography variant="caption">{hint}</Typography>
			<Box flexGrow={1} />
			{band !== undefined && (
				<Stack orientation="horizontal">
					<Badge variant={band.variant}>{band.label}</Badge>
				</Stack>
			)}
		</Box>
	);
};

// A label (with an optional icon) above its content, laid out on the page without any pane.
export const LabeledBlock = ({
	children,
	label,
	icon,
}: {
	children: ReactNode;
	label: string;
	icon?: IconName;
}) => {
	return (
		<Stack
			alignItems="stretch"
			gap={3}
		>
			<Stack
				alignItems="center"
				gap={2}
				orientation="horizontal"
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
				<Typography
					color="foregroundSecondary"
					variant="caption"
				>
					{label}
				</Typography>
			</Stack>
			{children}
		</Stack>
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
		<Section
			id={id}
			title={title}
			description={description}
			icon={icon}
		>
			<Stack
				alignItems="stretch"
				gap={8}
			>
				{children === undefined || children === null || children === false ? (
					<Typography variant="caption">{UNAVAILABLE_LABEL}</Typography>
				) : (
					children
				)}
				{sources !== undefined && <SourceLinks sources={sources} />}
			</Stack>
		</Section>
	);
};

const SourceLinks = ({ sources }: { sources: readonly { label: string; href: string }[] }) => {
	return (
		<Stack
			flexWrap="wrap"
			gap={2}
			orientation="horizontal"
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
		</Stack>
	);
};
