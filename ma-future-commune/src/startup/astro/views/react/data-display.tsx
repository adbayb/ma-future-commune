import {
	Badge,
	Box,
	Card,
	Icon,
	Link,
	Section,
	Stack,
	Table,
	Typography,
} from "@adbayb/design-system";
import type { IconName, TableProps } from "@adbayb/design-system";
import { createContext, useContext } from "react";
import type { ReactNode } from "react";
import { getMetricComparison } from "./national-medians";
import type { Comparison, MetricId, NationalMedians } from "./national-medians";
import { SCORE_BANDS } from "./score-bands";

/** Medians of every commune, to place a figure against the country. Empty outside a city page. */
export const NationalMediansContext = createContext<NationalMedians>({});

/*
 * The gap takes the color of its reading. The median is a neutral outlined chip, the same on every card and
 * unlike any badge variant (note and accent are both violet), to spot it at a glance.
 */
const TONE_VARIANTS = { favorable: "success", neutral: "accent", unfavorable: "warning" } as const;

export const ComparisonChips = ({ comparison }: { comparison: Comparison | undefined }) => {
	if (comparison === undefined) {
		return;
	}

	return (
		<Stack
			flexWrap="wrap"
			gap={2}
			orientation="horizontal"
		>
			<Badge variant={TONE_VARIANTS[comparison.tone]}>{comparison.gap}</Badge>
			<Box
				as="span"
				borderColor="borderStrong"
				borderRadius="md"
				borderStyle="solid"
				borderWidth={1}
				color="foregroundSecondary"
				display="inline-flex"
				fontSize="xs"
				fontWeight="medium"
				lineHeight="normal"
				paddingHorizontal={2}
				paddingVertical={0.5}
			>
				{`Médiane : ${comparison.median}`}
			</Box>
		</Stack>
	);
};

export const UNAVAILABLE_LABEL = "Donnée indisponible";

type KeyFigureProps = {
	children?: ReactNode;
	label: string;
	/** Compares the figure with the national median of `metric`; `value` is the figure as a number. */
	compare?: undefined | { metric: MetricId; value: number | undefined };
	/** A comparison computed by the caller, for metrics without a fixed identifier. */
	comparison?: Comparison | undefined;
	/** Pinned to the bottom edge of the card, so that it lines up across a row of cards. */
	footer?: ReactNode;
	hint?: string | undefined;
	icon: IconName;
	value: string | undefined;
};

export const KeyFigure = ({
	children,
	label,
	compare,
	comparison: givenComparison,
	footer,
	hint,
	icon,
	value,
}: KeyFigureProps) => {
	const medians = useContext(NationalMediansContext);

	if (value === undefined) {
		return;
	}

	const comparison =
		givenComparison ??
		(compare === undefined
			? undefined
			: getMetricComparison(compare.metric, compare.value, medians));

	return (
		<Card
			title={value}
			description={hint}
			eyebrow={label}
			footer={
				footer === undefined && comparison === undefined ? undefined : (
					<Stack
						alignItems="stretch"
						gap={2}
					>
						{footer}
						<ComparisonChips comparison={comparison} />
					</Stack>
				)
			}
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

const getContent = (children: ReactNode | undefined, sources: DataSectionProps["sources"]) => {
	return (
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
	);
};

// A theme of the page: one anchored section grouping several sub-sections.
export const DataSection = ({
	children,
	id,
	title,
	description,
	icon,
}: Omit<DataSectionProps, "sources">) => {
	return (
		<Section
			id={id}
			title={title}
			description={description}
			icon={icon}
		>
			<Stack
				alignItems="stretch"
				gap={14}
			>
				{children}
			</Stack>
		</Section>
	);
};

// A topic of a theme: its heading, a one-line reading guide, its data and its sources.
export const DataSubSection = ({
	children,
	id,
	title,
	description,
	sources,
}: Omit<DataSectionProps, "icon">) => {
	return (
		<Stack
			alignItems="stretch"
			gap={6}
		>
			<Stack
				alignItems="stretch"
				gap={2}
			>
				<Box
					as="h3"
					id={id}
					color="foregroundPrimary"
					fontFamily="display"
					fontSize="xl"
					fontWeight="semibold"
					letterSpacing="-0.01em"
					lineHeight="tight"
				>
					{title}
				</Box>
				<Typography variant="caption">{description}</Typography>
			</Stack>
			{getContent(children, sources)}
		</Stack>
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

/*
 * A table wider than the screen scrolls on its own instead of widening the whole page. `isFixedLayout`
 * gives every column the same width, so that stacked tables line up.
 */
export const ScrollableTable = <Row extends Record<string, unknown>>({
	isFixedLayout = false,
	...props
}: TableProps<Row> & { isFixedLayout?: boolean }) => {
	return (
		<Box
			data-fixed-table={isFixedLayout ? "" : undefined}
			maxWidth="100%"
			minWidth={0}
			unsafe_style={{ overflowX: "auto" }}
		>
			<Table {...props} />
		</Box>
	);
};

// The comparison of a table cell, under its value: the gap, then the median it refers to.
export const CellComparison = ({
	comparison,
	valueText,
}: {
	comparison: Comparison | undefined;
	/**
	 * The compared value, when it differs from the one shown in the cell (a count shown per
	 * inhabitants).
	 */
	valueText?: string | undefined;
}) => {
	if (comparison === undefined) {
		return;
	}

	return (
		<Box
			as="span"
			color="foregroundSecondary"
			display="block"
			fontSize="xs"
		>
			{`${valueText === undefined ? "" : `${valueText} · `}${comparison.gap} · médiane ${comparison.median}`}
		</Box>
	);
};
