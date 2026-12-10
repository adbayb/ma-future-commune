import { Box, Card, Grid, Link, Stack, Typography } from "@adbayb/design-system";
import type { ReactNode } from "react";
import type { ListCitiesPort } from "../../../../hexagon";
import { formatInteger, getCityHref, toHref } from "./format";
import { PageLayout } from "./page-layout";

type CitySummaryOutput = Awaited<ReturnType<ListCitiesPort["listCities"]>>[number];

export const SEARCH_ID = "recherche-commune";

type HomePageProps = {
	children: ReactNode;
	baseUrl: string;
	cities: readonly CitySummaryOutput[];
	isDemoData: boolean;
	snapshotExportedAt?: string | undefined;
};

const TOPICS = [
	{
		label: "Fiscalité locale",
		icon: "calendar",
		text: "Taux de taxe foncière et estimation pour une maison.",
	},
	{
		label: "Immobilier",
		icon: "board",
		text: "Prix médians au mètre carré des maisons et appartements.",
	},
	{
		label: "Revenus et emploi",
		icon: "assign",
		text: "Niveau de vie médian, pauvreté et chômage.",
	},
	{
		label: "Éducation",
		icon: "book",
		text: "Diplômes de la population et établissements scolaires.",
	},
	{
		label: "Risques",
		icon: "alertTriangle",
		text: "Sismicité, radon, inondations et catastrophes naturelles.",
	},
] as const;

const STEPS = [
	{
		label: "Étape 1",
		title: "Choisissez",
		text: "Recherchez une commune par son nom, ou parcourez-les par département.",
	},
	{
		label: "Étape 2",
		title: "Explorez",
		text: "Consultez ses indicateurs, chacun situé par rapport à la médiane des communes couvertes.",
	},
	{
		label: "Étape 3",
		title: "Comparez",
		text: "Lisez le score de la commune et la façon dont il est calculé.",
	},
] as const;

const POPULAR_CITIES_COUNT = 8;

export const HomePage = ({
	children,
	baseUrl,
	cities,
	isDemoData,
	snapshotExportedAt,
}: HomePageProps) => {
	const departmentsCount = new Set(
		cities.map((city) => {
			return city.department.code;
		}),
	).size;

	const popularCities = cities
		.toSorted((left, right) => {
			return right.population - left.population;
		})
		.slice(0, POPULAR_CITIES_COUNT);

	return (
		<PageLayout
			baseUrl={baseUrl}
			isDemoData={isDemoData}
			snapshotExportedAt={snapshotExportedAt}
		>
			<Stack
				alignItems="stretch"
				gap={12}
			>
				<Stack
					alignItems="stretch"
					gap={6}
				>
					<Stack
						alignItems="stretch"
						gap={5}
					>
						<Typography variant="title">Ma future commune</Typography>
						<Typography variant="subTitle">
							Comparez les communes pour trouver celle qui vous correspond.
						</Typography>
						<Box maxWidth="70ch">
							<Typography variant="body">
								{`Pour louer, acheter ou faire construire : fiscalité, logement, sécurité, transports, écoles et risques de ${formatInteger(cities.length)} communes réparties dans ${formatInteger(departmentsCount)} départements.`}
							</Typography>
						</Box>
					</Stack>
					<Card
						label="Trouver une commune"
						icon="search"
					>
						<Stack
							alignItems="stretch"
							gap={4}
						>
							{children}
							<Stack
								alignItems="stretch"
								gap={2}
							>
								<Typography variant="body">Les plus peuplées</Typography>
								<Box
									as="ul"
									display="flex"
									flexWrap="wrap"
									gap={4}
									unsafe_style={{ listStyle: "none", margin: 0, padding: 0 }}
								>
									{popularCities.map((city) => {
										return (
											<Box
												as="li"
												key={city.code}
											>
												<Link
													hasTrailingIcon={false}
													href={getCityHref(baseUrl, city.slug)}
												>
													{city.name}
												</Link>
											</Box>
										);
									})}
								</Box>
							</Stack>
							<Link
								href={toHref(baseUrl, "villes/")}
								icon="list"
							>
								Parcourir toutes les communes par département
							</Link>
						</Stack>
					</Card>
				</Stack>
				<Stack
					alignItems="stretch"
					gap={4}
				>
					<Typography variant="subTitle">Ce que vous y trouverez</Typography>
					<Grid minColumnWidth="12rem">
						{TOPICS.map((topic) => {
							return (
								<Card
									key={topic.label}
									label={topic.label}
									icon={topic.icon}
								>
									<Typography variant="body">{topic.text}</Typography>
								</Card>
							);
						})}
					</Grid>
				</Stack>
				<Stack
					alignItems="stretch"
					gap={4}
				>
					<Typography variant="subTitle">Comment ça marche</Typography>
					<Grid minColumnWidth="14rem">
						{STEPS.map((step) => {
							return (
								<Card
									key={step.label}
									label={step.label}
									title={step.title}
								>
									<Typography variant="body">{step.text}</Typography>
								</Card>
							);
						})}
					</Grid>
					<Link
						href={toHref(baseUrl, "score/")}
						icon="arrowRight"
					>
						Comprendre le calcul du score
					</Link>
				</Stack>
			</Stack>
		</PageLayout>
	);
};

/**
 * Label shown in the search suggestions: the department disambiguates homonyms.
 *
 * @param city - The commune.
 * @returns The label, e.g. `Nantes (44)`.
 */
export const getCityOptionLabel = (city: CitySummaryOutput) => {
	return `${city.name} (${city.department.code})`;
};
