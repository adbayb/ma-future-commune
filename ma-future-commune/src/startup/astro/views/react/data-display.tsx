import { Badge, Box, Card, Icon, Link, Section, Stack, Typography } from "@adbayb/design-system";
import type { IconName } from "@adbayb/design-system";
import type { ReactNode } from "react";
import { SCORE_BANDS } from "./score-bands";

export const UNAVAILABLE_LABEL = "Donnée indisponible";

type KeyFigureProps = {
	children?: ReactNode;
	label: string;
	/** Pinned to the bottom edge of the card, so that it lines up across a row of cards. */
	footer?: ReactNode;
	hint?: string | undefined;
	icon: IconName;
	value: string | undefined;
};

export const KeyFigure = ({ children, label, footer, hint, icon, value }: KeyFigureProps) => {
	if (value === undefined) {
		return;
	}

	return (
		<Card
			title={value}
			{...(hint === undefined ? {} : { description: hint })}
			{...(footer === undefined ? {} : { footer })}
			eyebrow={label}
			icon={icon}
		>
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

// The band badge sits in the footer, so that it lines up on the bottom edge of a row of cards.
export const ScoreFigure = ({ label, hint, icon, score }: ScoreFigureProps) => {
	if (score === undefined) {
		return;
	}

	const band = SCORE_BANDS.find(({ minimum }) => {
		return score >= minimum;
	});

	return (
		<Card
			title={`${score} / 100`}
			description={hint}
			eyebrow={label}
			footer={
				band === undefined ? undefined : (
					<Stack orientation="horizontal">
						<Badge variant={band.variant}>{band.label}</Badge>
					</Stack>
				)
			}
			icon={icon}
		/>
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
