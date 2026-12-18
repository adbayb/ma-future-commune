import {
	Badge,
	Box,
	Card,
	Icon,
	Link,
	Progress,
	Section,
	Stack,
	Typography,
} from "@adbayb/design-system";
import type { IconName } from "@adbayb/design-system";
import { createContext, useContext } from "react";
import type { ReactNode } from "react";
import { getMetricComparison } from "./national-medians";
import type { Comparison, MetricId, NationalMedians } from "./national-medians";
import { SCORE_BANDS } from "./score-bands";

/** Medians of every commune, to place a figure against the country. Empty outside a city page. */
export const NationalMediansContext = createContext<NationalMedians>({});

// The gap takes the color of its reading; the median it refers to is plain caption text.
const TONE_VARIANTS = { favorable: "success", neutral: "note", unfavorable: "warning" } as const;

export const ComparisonChips = ({ comparison }: { comparison: Comparison | undefined }) => {
	if (comparison === undefined) {
		return;
	}

	return (
		<Stack
			alignItems="center"
			flexWrap="wrap"
			gap={2}
			orientation="horizontal"
		>
			<Badge variant={TONE_VARIANTS[comparison.tone]}>{comparison.gap}</Badge>
			<Box
				as="span"
				color="foregroundTertiary"
				fontSize="xs"
			>
				{`médiane ${comparison.median}`}
			</Box>
		</Stack>
	);
};

// Inside a `FigureTable`, a `KeyFigure` renders as a row instead of a card.
const FigureListContext = createContext(false);

// One pane for a dense group of figures: aligned rows (label, value, comparison), not a card each.
export const FigureTable = ({ children }: { children: ReactNode }) => {
	return (
		<Box
			backdropFilter="frosted"
			backgroundColor="backgroundSurface"
			borderColor="borderPrimary"
			borderRadius="2xl"
			borderStyle="solid"
			borderWidth={1}
			overflow="hidden"
			paddingHorizontal={5}
		>
			<FigureListContext.Provider value>
				<Box unsafe_style={{ marginTop: -1 }}>{children}</Box>
			</FigureListContext.Provider>
		</Box>
	);
};

const FigureRow = ({
	children,
	label,
	comparison,
	footer,
	hint,
	value,
}: {
	children: ReactNode;
	label: string;
	comparison: Comparison | undefined;
	footer: ReactNode;
	hint: string | undefined;
	value: string;
}) => {
	return (
		<Box
			alignItems="center"
			borderColor="borderPrimary"
			borderTopStyle="solid"
			borderTopWidth={1}
			display="flex"
			flexWrap="wrap"
			gap={6}
			paddingVertical={4}
		>
			<Box unsafe_style={{ flex: "3 1 16rem", minWidth: 0 }}>
				<Typography variant="body">{label}</Typography>
				{hint !== undefined && (
					<Typography
						color="foregroundSecondary"
						variant="caption"
					>
						{hint}
					</Typography>
				)}
				{children}
				{footer}
			</Box>
			<Box
				color="foregroundPrimary"
				fontFamily="display"
				fontSize="xl"
				fontWeight="semibold"
				letterSpacing="-0.01em"
				lineHeight="tight"
				unsafe_style={{ flex: "1 1 9rem", minWidth: 0 }}
			>
				{value}
			</Box>
			<Box unsafe_style={{ flex: "3 1 18rem", minWidth: 0 }}>
				<ComparisonChips comparison={comparison} />
			</Box>
		</Box>
	);
};

// Inside `HighlightedFigures`, figures render as plain cells on the page background.
const HighlightedFiguresContext = createContext(false);

// The figures that lead a page, laid out without any card so that they read as part of the headline.
export const HighlightedFigures = ({ children }: { children: ReactNode }) => {
	return (
		<HighlightedFiguresContext.Provider value>
			<Stack
				alignItems="stretch"
				gap={10}
			>
				{children}
			</Stack>
		</HighlightedFiguresContext.Provider>
	);
};

const PanelCell = ({
	children,
	label,
	footer,
	hint,
	size,
	value,
}: {
	children?: ReactNode;
	label: string;
	footer?: ReactNode;
	hint?: string | undefined;
	size: "large" | "medium";
	value: ReactNode;
}) => {
	const hintElement =
		hint === undefined ? undefined : (
			<Typography
				color="foregroundSecondary"
				variant="caption"
			>
				{hint}
			</Typography>
		);

	return (
		<Box
			display="flex"
			flexDirection="column"
			gap={2}
			unsafe_style={{ height: "100%" }}
		>
			{size === "large" ? (
				// A score names a verdict, so its label reads as a heading, not as a caption.
				<Box
					as="p"
					color="foregroundPrimary"
					fontSize="lg"
					fontWeight="semibold"
					lineHeight="tight"
				>
					{label}
				</Box>
			) : (
				<Typography
					color="foregroundSecondary"
					variant="caption"
				>
					{label}
				</Typography>
			)}
			<Box
				as="p"
				color="foregroundPrimary"
				fontFamily="display"
				fontSize={size === "large" ? "4xl" : "2xl"}
				fontWeight="bold"
				letterSpacing="-0.02em"
				lineHeight="tight"
			>
				{value}
			</Box>
			{hintElement !== undefined && size === "medium" && hintElement}
			{children}
			{footer !== undefined && (
				// Pinned to the bottom edge, so that it lines up across a row of cells.
				<Box
					paddingTop={2}
					unsafe_style={{ marginTop: "auto" }}
				>
					{footer}
				</Box>
			)}
			{/* A large figure ends with its hint, so that the optional line never shifts the rows above it. */}
			{size === "large" && hintElement}
		</Box>
	);
};

// A link laid out like the other highlighted figures, for a source that is not a figure itself.
export const HighlightedLink = ({
	label,
	hint,
	href,
	linkLabel,
}: {
	label: string;
	hint: string;
	href: string;
	linkLabel: string;
}) => {
	return (
		<PanelCell
			label={label}
			hint={hint}
			size="medium"
			value={
				<Link
					href={href}
					isExternal
				>
					{linkLabel}
				</Link>
			}
		/>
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
	value: string | undefined;
};

export const KeyFigure = ({
	children,
	label,
	compare,
	comparison: givenComparison,
	footer,
	hint,
	value,
}: KeyFigureProps) => {
	const medians = useContext(NationalMediansContext);
	const isInList = useContext(FigureListContext);
	const isInPanel = useContext(HighlightedFiguresContext);

	if (value === undefined) {
		return;
	}

	const comparison =
		givenComparison ??
		(compare === undefined
			? undefined
			: getMetricComparison(compare.metric, compare.value, medians));

	if (isInList) {
		return (
			<FigureRow
				label={label}
				comparison={comparison}
				footer={footer}
				hint={hint}
				value={value}
			>
				{children}
			</FigureRow>
		);
	}

	if (isInPanel) {
		return (
			<PanelCell
				label={label}
				footer={<ComparisonChips comparison={comparison} />}
				hint={hint}
				size="medium"
				value={value}
			>
				{children}
			</PanelCell>
		);
	}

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
		>
			{children}
		</Card>
	);
};

type ScoreFigureProps = {
	label: string;
	hint: string | undefined;
	score: number | undefined;
};

// The band badge sits in the footer, so that it lines up on the bottom edge of a row of cards.
export const ScoreFigure = ({ label, hint, score }: ScoreFigureProps) => {
	if (score === undefined) {
		return;
	}

	const band = SCORE_BANDS.find(({ minimum }) => {
		return score >= minimum;
	});

	return (
		<PanelCell
			label={label}
			footer={
				band === undefined ? undefined : (
					<Stack orientation="horizontal">
						<Badge variant={band.variant}>{band.label}</Badge>
					</Stack>
				)
			}
			hint={hint}
			size="large"
			value={`${score} / 100`}
		>
			<Progress
				accessibilityLabel={`${label} : ${score} sur 100`}
				value={score}
			/>
		</PanelCell>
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
				gap={16}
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
			gap={8}
		>
			<Stack
				alignItems="stretch"
				gap={3}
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
		<Box
			as="details"
			color="foregroundSecondary"
			fontSize="sm"
		>
			<Box
				as="summary"
				color="foregroundAccent"
				cursor="pointer"
			>
				{sources.length > 1 ? `Voir les ${sources.length} sources` : "Voir la source"}
			</Box>
			<Stack
				flexWrap="wrap"
				gap={3}
				marginTop={2}
				orientation="horizontal"
			>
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
