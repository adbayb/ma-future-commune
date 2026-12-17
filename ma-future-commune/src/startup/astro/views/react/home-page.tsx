import {
	Box,
	Card,
	Grid,
	Link,
	PageHeader,
	Separator,
	Stack,
	Steps,
	Typography,
} from "@adbayb/design-system";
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
		text: "Taux de taxe foncière et estimation pour une maison.",
	},
	{
		label: "Immobilier",
		text: "Prix médians au mètre carré des maisons et appartements.",
	},
	{
		label: "Revenus et emploi",
		text: "Niveau de vie médian, pauvreté et chômage.",
	},
	{
		label: "Éducation",
		text: "Diplômes de la population et établissements scolaires.",
	},
	{
		label: "Risques",
		text: "Sismicité, radon, inondations et catastrophes naturelles.",
	},
] as const;

const STEPS = [
	{
		title: "Choisissez",
		text: "Recherchez une commune par son nom, ou parcourez-les par département.",
	},
	{
		title: "Explorez",
		text: "Consultez ses indicateurs, chacun situé par rapport à la médiane des communes couvertes.",
	},
	{
		title: "Comparez",
		text: "Lisez les scores acheteur, locataire et investisseur de la commune et la façon dont ils sont calculés.",
	},
] as const;

const POPULAR_CITIES_COUNT = 5;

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
				gap={10}
			>
				<Stack
					alignItems="stretch"
					gap={6}
				>
					<PageHeader
						title="Ma future commune"
						description={`Pour louer, acheter ou faire construire : fiscalité, logement, sécurité, transports, écoles et risques de ${formatInteger(cities.length)} communes réparties dans ${formatInteger(departmentsCount)} départements.`}
						subtitle="Comparez les communes pour trouver celle qui vous correspond."
					/>
					<Card
						eyebrow="Trouver une commune"
						icon="search"
					>
						<Stack
							alignItems="stretch"
							gap={5}
						>
							{children}
							<Box
								as="ul"
								alignItems="center"
								display="flex"
								flexWrap="wrap"
								gap={4}
							>
								<Box as="li">
									<Typography
										color="foregroundSecondary"
										variant="body"
									>
										Plus grandes communes :
									</Typography>
								</Box>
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
								<Box as="li">
									<Link href={toHref(baseUrl, "villes/")}>
										Toutes les communes
									</Link>
								</Box>
							</Box>
						</Stack>
					</Card>
				</Stack>
				<Separator />
				<Stack
					alignItems="stretch"
					gap={6}
				>
					<Typography variant="subTitle">Ce que vous y trouverez</Typography>
					<Grid
						gap={8}
						minColumnWidth="10rem"
					>
						{TOPICS.map((topic) => {
							return (
								<Stack
									key={topic.label}
									alignItems="stretch"
									gap={1}
								>
									<Box
										as="h3"
										color="foregroundPrimary"
										fontSize="base"
										fontWeight="bold"
									>
										{topic.label}
									</Box>
									<Typography
										color="foregroundSecondary"
										variant="body"
									>
										{topic.text}
									</Typography>
								</Stack>
							);
						})}
					</Grid>
				</Stack>
				<Separator />
				<Stack
					alignItems="stretch"
					gap={6}
				>
					<Typography variant="subTitle">Comment ça marche</Typography>
					<Steps
						items={STEPS.map((step) => {
							return {
								title: step.title,
								description: step.text,
							};
						})}
					/>
					<Link
						href={toHref(baseUrl, "score/")}
						icon="arrowRight"
					>
						Comprendre le calcul des scores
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
