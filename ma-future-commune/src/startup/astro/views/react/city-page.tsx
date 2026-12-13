import {
	Badge,
	Card,
	Breadcrumb,
	Callout,
	Grid,
	Link,
	PageHeader,
	Progress,
	Stack,
	Typography,
} from "@adbayb/design-system";
import type { BadgeProps } from "@adbayb/design-system";
import { useContext } from "react";
import type { GetCityProfilesPort } from "../../../../hexagon";
import { Building, PopulationAndHousing, Safety, Services } from "./building-sections";
import { CityNavigation } from "./city-navigation";
import {
	CellComparison,
	ComparisonLine,
	DataSection,
	DataSubSection,
	KeyFigure,
	NationalMediansContext,
	LabeledBlock,
	ScoreFigure,
	UNAVAILABLE_LABEL,
	ScrollableTable,
} from "./data-display";
import { DATA_SOURCES } from "./data-sources";
import {
	formatEuros,
	formatInteger,
	formatOptional,
	formatPercent,
	getDepartmentAnchor,
	toHref,
	yearHint,
} from "./format";
import {
	CommutingSection,
	ElectionSection,
	FinancesSection,
	HealthSection,
	HousingQualitySection,
	LivingEnvironmentSection,
	NoiseSection,
} from "./living-sections";
import { getMetricComparison, getOffenceComparison } from "./national-medians";
import type { MetricId, NationalMedians } from "./national-medians";
import { PageLayout } from "./page-layout";
import { TransportSection } from "./transport-section";

type CityPageProps = {
	baseUrl: string;
	isDemoData: boolean;
	nationalMedians?: NationalMedians | undefined;
	profile: CityProfileOutput;
	snapshotExportedAt?: string | undefined;
};

type CityProfileOutput = Awaited<ReturnType<GetCityProfilesPort["getCityProfiles"]>>[number];

type ClayShrinkSwellExposure = NonNullable<
	NonNullable<CityProfileOutput["naturalRisks"]>["clayShrinkSwellExposure"]
>;

type EducationOutput = NonNullable<CityProfileOutput["education"]>;

type LocalTaxesOutput = NonNullable<CityProfileOutput["localTaxes"]>;

type NaturalRisksOutput = NonNullable<CityProfileOutput["naturalRisks"]>;

type RealEstateOutput = NonNullable<CityProfileOutput["realEstate"]>;

type RentsOutput = NonNullable<CityProfileOutput["rents"]>;

const NO_MEDIANS = {};

export const CityPage = ({
	baseUrl,
	isDemoData,
	nationalMedians = NO_MEDIANS,
	profile,
	snapshotExportedAt,
}: CityPageProps) => {
	const available = getSectionAvailability(profile);

	return (
		<PageLayout
			baseUrl={baseUrl}
			isDemoData={isDemoData}
			snapshotExportedAt={snapshotExportedAt}
		>
			<NationalMediansContext.Provider value={nationalMedians}>
				{/* Cancels the last section's bottom padding so the footer gap matches the other pages. */}
				<Stack
					alignItems="stretch"
					marginBottom="-14"
				>
					<Stack
						alignItems="stretch"
						gap={8}
						paddingBottom={8}
					>
						<Breadcrumb
							items={[
								{ label: "Accueil", href: toHref(baseUrl) },
								{
									label: `${profile.department.name} (${profile.department.code})`,
									href: toHref(
										baseUrl,
										`villes/#${getDepartmentAnchor(profile.department.code)}`,
									),
								},
								{ label: profile.name },
							]}
						/>
						<Stack
							alignItems="stretch"
							gap={4}
						>
							<PageHeader
								title={profile.name}
								description={describeCity(profile)}
							/>
							<Stack
								flexWrap="wrap"
								gap={2}
								orientation="horizontal"
							>
								{profile.postalCodes.map((postalCode) => {
									return (
										<Badge
											key={postalCode}
											icon="box"
										>
											{postalCode}
										</Badge>
									);
								})}
							</Stack>
						</Stack>
					</Stack>

					<Stack
						alignItems="stretch"
						gap={8}
						paddingBottom={14}
					>
						<KeyFigures profile={profile} />
						{hasScore(profile) && (
							<Link href={toHref(baseUrl, "score/")}>
								Comprendre le calcul des scores
							</Link>
						)}
					</Stack>

					<CityNavigation />

					<MarketTheme
						available={available}
						profile={profile}
					/>

					<DataSection
						id="fiscalite-finances"
						title="Fiscalité et finances locales"
						description="Taux votés par la commune et ses groupements, et santé financière de la commune : une dette élevée ou une épargne faible peut annoncer une hausse de la fiscalité."
						icon="calendar"
					>
						<DataSubSection
							id="fiscalite"
							title="Fiscalité locale"
							description="À base cadastrale égale, un taux plus élevé augmente la taxe ; le montant dépend aussi du bien."
							sources={[
								{ label: "DGFiP : fiscalité locale", href: DATA_SOURCES.taxes },
							]}
						>
							{profile.localTaxes && <LocalTaxes localTaxes={profile.localTaxes} />}
						</DataSubSection>
						<FinancesSection profile={profile} />
					</DataSection>

					<DataSection
						id="construction"
						title="Construction et rénovation"
						description="Terrains, urbanisme, taxe d'aménagement, performance énergétique et construction neuve. Un prix ou un taux élevé augmente le coût, sans renseigner sur la constructibilité d'une parcelle."
						icon="pencil"
					>
						<DataSubSection
							id="construire"
							title="Terrains et urbanisme"
							description="Prix des terrains à bâtir, taxe d'aménagement et règles d'urbanisme."
							sources={[
								{ label: "DVF : terrains", href: DATA_SOURCES.land },
								{
									label: "DGFiP : taxe d'aménagement",
									href: DATA_SOURCES.developmentTax,
								},
								{ label: "Géoportail de l'urbanisme", href: DATA_SOURCES.planning },
								{ label: "Zonage ABC", href: DATA_SOURCES.zoning },
							]}
						>
							{available.building && (
								<Building
									developmentTax={profile.developmentTax}
									housingZone={profile.housingZone}
									landPrices={profile.landPrices}
									planningDocument={profile.planningDocument}
								/>
							)}
						</DataSubSection>
						<HousingQualitySection profile={profile} />
					</DataSection>

					<HabitantsTheme
						available={available}
						profile={profile}
					/>

					<ServicesTheme
						available={available}
						profile={profile}
					/>

					<DataSection
						id="environnement"
						title="Cadre de vie et nuisances"
						description="Occupation du sol, climat, qualité de l'air et bruit des avions : le climat est celui de la station la plus proche, la qualité de l'air n'est publiée que pour une partie des communes."
						icon="sparkle"
					>
						<LivingEnvironmentSection profile={profile} />
						<NoiseSection profile={profile} />
					</DataSection>

					<DataSection
						id="securite-risques"
						title="Sécurité et risques"
						description="Délinquance enregistrée et risques naturels et technologiques : à vérifier à l'échelle de la parcelle avant tout achat."
						icon="alertOctagon"
					>
						<DataSubSection
							id="securite"
							title="Sécurité"
							description="Crimes et délits enregistrés par la police et la gendarmerie. Un taux inférieur indique moins de faits enregistrés relativement à la population ou aux logements, pas l'absence de risque."
							sources={[
								{
									label: "SSMSI : délinquance enregistrée",
									href: DATA_SOURCES.crime,
								},
							]}
						>
							{profile.crime && <Safety crime={profile.crime} />}
						</DataSubSection>
						<DataSubSection
							id="risques"
							title="Risques naturels et technologiques"
							description="Risques recensés sur le territoire de la commune : à vérifier à l'échelle de la parcelle avant tout achat de terrain."
							sources={[{ label: "Géorisques", href: DATA_SOURCES.risks }]}
						>
							{profile.naturalRisks && (
								<NaturalRisks
									center={profile.center}
									naturalRisks={profile.naturalRisks}
								/>
							)}
						</DataSubSection>
					</DataSection>
				</Stack>
			</NationalMediansContext.Provider>
		</PageLayout>
	);
};

type ThemeProps = {
	available: ReturnType<typeof getSectionAvailability>;
	profile: CityProfileOutput;
};

const MarketTheme = ({ available, profile }: ThemeProps) => {
	return (
		<DataSection
			id="marche-immobilier"
			title="Marché immobilier"
			description="Prix de vente, loyers et leur évolution : un prix élevé indique un marché plus coûteux, sans préjuger du prix d'un bien particulier."
			icon="box"
		>
			<DataSubSection
				id="immobilier"
				title="Prix et loyers"
				description="Prix médians au mètre carré des logements existants, loyers d'annonce et rendement brut."
				sources={[
					{ label: "Cerema : DV3F", href: DATA_SOURCES.property },
					{ label: "Carte des loyers", href: DATA_SOURCES.rents },
				]}
			>
				{profile.realEstate !== undefined && available.realEstate && (
					<RealEstate
						realEstate={profile.realEstate}
						rents={profile.rents}
					/>
				)}
			</DataSubSection>
			<DataSubSection
				id="evolution-prix"
				title="Évolution des prix et des loyers"
				description="Prix de vente médians (DVF) et loyers d'annonce par année, pour les maisons et les appartements. Un loyer en hausse plus rapide que le prix améliore le rendement."
				sources={[
					{ label: "Cerema : DV3F", href: DATA_SOURCES.property },
					{ label: "Carte des loyers", href: DATA_SOURCES.rents },
				]}
			>
				{available.priceHistory && (
					<PriceHistory
						realEstate={profile.realEstate}
						rents={profile.rents}
					/>
				)}
			</DataSubSection>
		</DataSection>
	);
};

const HabitantsTheme = ({ available, profile }: ThemeProps) => {
	return (
		<DataSection
			id="habitants"
			title="Population et société"
			description="Population, logement, revenus, emploi, éducation et vote : ces chiffres décrivent la commune, sans en expliquer les causes."
			icon="assign"
		>
			<DataSubSection
				id="population-logement"
				title="Population et logement"
				description="Dynamique démographique, âge de la population et composition du parc au recensement."
				sources={[
					{
						label: "API Géo : communes et population",
						href: DATA_SOURCES.cities,
					},
					{
						label: "INSEE : population et logement",
						href: DATA_SOURCES.insee,
					},
				]}
			>
				<PopulationAndHousing
					age={profile.age}
					areaKm2={profile.areaKm2}
					density={profile.density}
					housing={profile.housing}
					population={profile.population}
					populationTrend={profile.populationTrend}
				/>
			</DataSubSection>
			<DataSubSection
				id="revenus"
				title="Revenus et emploi"
				description="Niveau de vie et pauvreté des ménages fiscaux (Filosofi), chômage au sens du recensement."
				sources={[{ label: "INSEE : revenus et emploi", href: DATA_SOURCES.insee }]}
			>
				{available.incomeAndEmployment && (
					<Grid
						gap={4}
						minColumnWidth="14rem"
					>
						<KeyFigure
							label="Niveau de vie médian"
							compare={{
								metric: "income.median",
								value: profile.income?.medianLivingStandard,
							}}
							hint={`Revenu disponible par unité de consommation. ${yearHint(profile.income?.year) ?? ""}`}
							icon="sparkle"
							value={formatOptional(
								profile.income?.medianLivingStandard,
								formatEuros,
							)}
						/>
						<KeyFigure
							label="Taux de pauvreté"
							compare={{
								metric: "income.poverty",
								value: profile.income?.povertyRate,
							}}
							hint="Part sous 60 % du niveau de vie médian national."
							icon="alertTriangle"
							value={formatOptional(profile.income?.povertyRate, formatPercent)}
						/>
						<KeyFigure
							label="Taux de chômage"
							compare={{
								metric: "unemployment",
								value: profile.employment?.unemploymentRate,
							}}
							hint={`Part des actifs sans emploi au sens du recensement. ${yearHint(profile.employment?.year) ?? ""}`}
							icon="assign"
							value={formatOptional(
								profile.employment?.unemploymentRate,
								formatPercent,
							)}
						/>
					</Grid>
				)}
			</DataSubSection>
			<DataSubSection
				id="education"
				title="Niveau d'éducation"
				description="Diplôme le plus élevé obtenu par la population de 15 ans ou plus non scolarisée : cela décrit les diplômés, pas la qualité des écoles locales."
				sources={[{ label: "INSEE : recensement", href: DATA_SOURCES.insee }]}
			>
				{profile.education && <Education education={profile.education} />}
			</DataSubSection>
			<ElectionSection profile={profile} />
		</DataSection>
	);
};

const ServicesTheme = ({ available, profile }: ThemeProps) => {
	return (
		<DataSection
			id="services-mobilite"
			title="Services et mobilité"
			description="Écoles, équipements, accès aux médecins, transports et déplacements. Des nombres plus élevés peuvent indiquer une offre plus large, sans mesurer la proximité ni la capacité."
			icon="bolt"
		>
			<DataSubSection
				id="ecoles"
				title="Écoles, collèges et lycées"
				description="Établissements ouverts, publics et privés, situés sur la commune. Le nombre ne mesure ni les places disponibles ni les établissements voisins."
				sources={[{ label: "Annuaire de l'éducation", href: DATA_SOURCES.schools }]}
			>
				{profile.schools && (
					<Grid
						gap={4}
						minColumnWidth="14rem"
					>
						<KeyFigure
							label="Écoles"
							compare={{
								metric: "school.primary",
								value: toTenThousand(
									profile.schools.primarySchools,
									profile.population,
								),
							}}
							hint="Comparaison pour 10 000 habitants."
							icon="book"
							value={formatInteger(profile.schools.primarySchools)}
						/>
						<KeyFigure
							label="Collèges"
							compare={{
								metric: "school.middle",
								value: toTenThousand(
									profile.schools.middleSchools,
									profile.population,
								),
							}}
							hint="Comparaison pour 10 000 habitants."
							icon="book"
							value={formatInteger(profile.schools.middleSchools)}
						/>
						<KeyFigure
							label="Lycées"
							compare={{
								metric: "school.high",
								value: toTenThousand(
									profile.schools.highSchools,
									profile.population,
								),
							}}
							hint="Comparaison pour 10 000 habitants."
							icon="book"
							value={formatInteger(profile.schools.highSchools)}
						/>
					</Grid>
				)}
			</DataSubSection>
			<DataSubSection
				id="services"
				title="Équipements et connectivité"
				description="Équipements recensés dans la commune et éligibilité à la fibre."
				sources={[
					{ label: "INSEE : équipements", href: DATA_SOURCES.services },
					{ label: "Arcep : fibre", href: DATA_SOURCES.broadband },
				]}
			>
				{available.services && (
					<Services
						broadband={profile.broadband}
						localServices={profile.localServices}
						population={profile.population}
					/>
				)}
			</DataSubSection>
			<HealthSection profile={profile} />
			<TransportSection transport={profile.transport} />
			<CommutingSection profile={profile} />
		</DataSection>
	);
};

const getSectionAvailability = (profile: CityProfileOutput) => {
	return {
		building: hasData(
			profile.landPrices,
			profile.developmentTax?.baseRate,
			profile.developmentTax?.estimate,
			profile.housingZone,
			profile.planningDocument,
		),
		incomeAndEmployment: hasData(
			profile.income?.medianLivingStandard,
			profile.income?.povertyRate,
			profile.employment,
		),
		priceHistory: hasData(
			(profile.realEstate?.history.length ?? 0) > 1 ? true : undefined,
			(profile.rents?.history.length ?? 0) > 1 ? true : undefined,
		),
		realEstate: hasData(
			profile.realEstate?.houses,
			profile.realEstate?.apartments,
			profile.rents?.apartments,
			profile.rents?.houses,
		),
		services: hasData(profile.localServices, profile.broadband?.fibreCoverageShare),
	};
};

const hasData = (...values: unknown[]) => {
	return values.some((value) => {
		return value !== undefined;
	});
};

/*
 * Shared by the rows of figures so that each row holds as many cards as fit, stretched to the full
 * width: rows of three cards leave no blank on wide screens. Wide enough to keep one card per row on
 * the largest phones (440px wide, 15px root font), where two cramped cards would fit.
 */
const KEY_FIGURE_MIN_WIDTH = "14rem";

const hasScore = (profile: CityProfileOutput) => {
	return PERSONA_SCORES.some(({ persona }) => {
		return profile.benchmark.scores[persona].score !== undefined;
	});
};

const KeyFigures = ({ profile }: { profile: CityProfileOutput }) => {
	const medians = useContext(NationalMediansContext);

	const burglary = profile.crime?.offences.find((offence) => {
		return offence.label === "Cambriolages de logement";
	});

	return (
		<Stack
			alignItems="stretch"
			gap={4}
		>
			<Grid
				gap={4}
				minColumnWidth={KEY_FIGURE_MIN_WIDTH}
			>
				{PERSONA_SCORES.map(({ label, focus, icon, persona }) => {
					return (
						<ScoreFigure
							key={persona}
							label={label}
							hint={getScoreHint(profile, persona, focus)}
							icon={icon}
							score={profile.benchmark.scores[persona].score}
						/>
					);
				})}
			</Grid>
			<Grid
				gap={4}
				minColumnWidth={KEY_FIGURE_MIN_WIDTH}
			>
				<KeyFigure
					label="Cambriolages de logement"
					comparison={getOffenceComparison(
						"Cambriolages de logement",
						burglary?.ratePerThousand,
						medians,
					)}
					hint={getBurglaryHint(profile)}
					icon="alertTriangle"

					value={formatOptional(burglary?.ratePerThousand, (rate) => {
						return `${rate.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} / 1 000`;
					})}
				/>
				<KeyFigure
					label="Prix médian d'un terrain"
					compare={{
						metric: "landPrice.median",
						value: profile.landPrices?.medianPricePerSquareMeter,
					}}
					hint={
						profile.landPrices === undefined
							? undefined
							: `Terrains à bâtir, ${profile.landPrices.fromYear}-${profile.landPrices.toYear}`
					}
					icon="grid"

					value={formatOptional(
						profile.landPrices?.medianPricePerSquareMeter,
						(value) => {
							return `${formatEuros(value)} / m²`;
						},
					)}
				/>
				<KeyFigure
					label="Taxe foncière (bâti)"
					compare={{
						metric: "tax.developedLand",
						value: profile.localTaxes?.developedLandRate,
					}}
					hint={
						profile.localTaxes === undefined
							? undefined
							: `Taux global voté en ${profile.localTaxes.year}. Un taux inférieur réduit la taxe à valeur locative égale.`
					}
					icon="calendar"

					value={formatOptional(profile.localTaxes?.developedLandRate, formatPercent)}
				/>
			</Grid>
			<Card
				description="Les avis sur Ville Idéale sont volontaires et subjectifs ; ils ne sont pas nécessairement représentatifs."
				eyebrow="Avis des habitants"
				footer={
					<Link
						href={`https://www.ville-ideale.fr/${profile.slug.slice(0, -(profile.code.length + 1))}_${encodeURIComponent(profile.code)}`}
						isExternal
					>
						Consulter les avis sur Ville Idéale
					</Link>
				}
				icon="heart"
			/>
		</Stack>
	);
};

const PERSONA_SCORES = [
	{
		label: "Score acheteur",
		focus: "coût de la propriété (taxe foncière, prix), sécurité, santé, famille et risques",
		icon: "box",
		persona: "buyer",
	},
	{
		label: "Score locataire",
		focus: "emploi, prix, sécurité, transports, commerces et logement social",
		icon: "heart",
		persona: "tenant",
	},
	{
		label: "Score investisseur",
		focus: "demande (tension, population, vacance), solvabilité des habitants et prix d'entrée",
		icon: "sparkle",
		persona: "investor",
	},
] as const;

const getScoreHint = (
	profile: CityProfileOutput,
	persona: (typeof PERSONA_SCORES)[number]["persona"],
	focus: string,
) => {
	const { coverage, score } = profile.benchmark.scores[persona];
	const base = `Indice comparatif indicatif sur 100 (${focus}) ; plus élevé est favorable.`;

	return score === undefined || coverage === undefined || coverage >= 100
		? base
		: `${base} Calculé sur les indicateurs disponibles (${coverage} % de la pondération).`;
};

const getBurglaryHint = (profile: CityProfileOutput) => {
	const burglary = profile.crime?.offences.find((offence) => {
		return offence.label === "Cambriolages de logement";
	});

	if (burglary?.ratePerThousand === undefined) {
		return "Donnée non publiée ou indisponible.";
	}

	const countText =
		burglary.count === undefined ? "" : ` ${formatInteger(burglary.count)} faits enregistrés.`;

	return `Pour 1 000 logements en ${profile.crime?.year}.${countText} Un taux inférieur indique moins de faits enregistrés.`;
};

const LocalTaxes = ({ localTaxes }: { localTaxes: LocalTaxesOutput }) => {
	const medians = useContext(NationalMediansContext);
	const { estimate } = localTaxes;
	const breakdown = localTaxes.developedLandBreakdown;

	const taxes: { label: string; metric: MetricId | undefined; rate: number | undefined }[] = [
		{
			label: "Taxe foncière sur les propriétés bâties",
			metric: "tax.developedLand",
			rate: localTaxes.developedLandRate,
		},
		...(breakdown === undefined
			? []
			: [
					{ label: "dont part de la commune", metric: undefined, rate: breakdown.city },
					{
						label: "dont part de l'intercommunalité",
						metric: undefined,
						rate: breakdown.intercommunality,
					},
					{
						label: "dont syndicats et taxes spéciales",
						metric: undefined,
						rate: breakdown.others,
					},
				]),
		{
			label: "Taxe foncière sur les propriétés non bâties (terrain)",
			metric: "tax.undevelopedLand",
			rate: localTaxes.undevelopedLandRate,
		},
		{
			label: "Taxe d'enlèvement des ordures ménagères",
			metric: "tax.wasteCollection",
			rate: localTaxes.wasteCollectionRate,
		},
		{
			label: "Taxe d'habitation (résidences secondaires)",
			metric: "tax.secondaryHousing",
			rate: localTaxes.secondaryHousingRate,
		},
	];

	const rows = taxes.map(({ label, metric, rate }) => {
		const comparison =
			metric === undefined ? undefined : getMetricComparison(metric, rate, medians);

		return {
			label,
			comparison,
			rate: formatOptional(rate, formatPercent) ?? UNAVAILABLE_LABEL,
		};
	});

	return (
		<Stack
			alignItems="stretch"
			gap={8}
		>
			<ScrollableTable
				columns={[
					{
						key: "label",
						label: `Taxe (${localTaxes.year})`,
						render: (row) => {
							return row.label;
						},
					},
					{
						key: "rate",
						label: "Taux",
						render: (row) => {
							return (
								<>
									{row.rate}
									<CellComparison comparison={row.comparison} />
								</>
							);
						},
					},
				]}
				rows={rows}
			/>
			<Typography variant="caption">
				Le taux de taxe foncière affiché est le taux global, qui additionne les parts de la
				commune, de l’intercommunalité, des syndicats et des taxes spéciales : c’est lui qui
				s’applique sur l’avis d’imposition. Certains sites n’affichent que la part
				communale.
			</Typography>
			{estimate.propertyTax !== undefined && (
				<Callout title="Estimation pour une maison">
					{`Pour une valeur locative cadastrale de ${formatEuros(estimate.rentalValue)} par an (ordre de grandeur d'une maison récente d'environ 100 m²), la taxe foncière s'élèverait à environ ${formatEuros(estimate.propertyTax)} par an${estimate.wasteCollectionTax === undefined ? "" : `, plus ${formatEuros(estimate.wasteCollectionTax)} de taxe d'ordures ménagères`}. Une construction neuve peut être exonérée de taxe foncière pendant deux ans, totalement ou partiellement selon la délibération de la commune.`}
				</Callout>
			)}
		</Stack>
	);
};

const getRentHint = (rents: RentsOutput, market: RentsOutput["apartments"]) => {
	if (market === undefined) {
		return `Loyers d'annonce ${rents.year}`;
	}

	return market.isEstimated
		? `Estimé à partir des communes voisines (${formatInteger(market.listingCount)} annonces dans la commune), charges comprises, ${rents.year}`
		: `${formatInteger(market.listingCount)} annonces en ${rents.year}, charges comprises`;
};

const RealEstate = ({
	realEstate,
	rents,
}: {
	realEstate: RealEstateOutput;
	rents: RentsOutput | undefined;
}) => {
	const markets = [
		{ label: "Maisons", market: realEstate.houses },
		{ label: "Appartements", market: realEstate.apartments },
	];

	return (
		<Stack
			alignItems="stretch"
			gap={4}
		>
			<Grid
				gap={4}
				minColumnWidth={KEY_FIGURE_MIN_WIDTH}
			>
				{markets.map(({ label, market }) => {
					return (
						<KeyFigure
							key={label}
							label={`${label} : prix médian`}
							compare={{
								metric: label === "Maisons" ? "sale.houses" : "sale.apartments",
								value: market?.medianPricePerSquareMeter,
							}}
							hint={
								market?.salesCount === undefined
									? `Ventes ${realEstate.year}`
									: `${formatInteger(market.salesCount)} ventes en ${realEstate.year}`
							}
							icon="star"

							value={formatOptional(market?.medianPricePerSquareMeter, (value) => {
								return `${formatEuros(value)} / m²`;
							})}
						/>
					);
				})}
			</Grid>
			{rents !== undefined && (
				<Grid
					gap={4}
					minColumnWidth={KEY_FIGURE_MIN_WIDTH}
				>
					{markets.map(({ label }) => {
						const market = label === "Maisons" ? rents.houses : rents.apartments;

						return (
							<KeyFigure
								key={`rent-${label}`}
								label={`${label} : loyer d'annonce`}
								compare={{
									metric: label === "Maisons" ? "rent.houses" : "rent.apartments",
									value: market?.rentPerSquareMeter,
								}}
								hint={getRentHint(rents, market)}
								icon="calendar"

								value={formatOptional(market?.rentPerSquareMeter, (value) => {
									return `${value.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} € / m² / mois`;
								})}
							/>
						);
					})}
					<KeyFigure
						label="Rendement locatif brut"
						compare={{ metric: "rent.yield", value: rents.grossYield }}
						hint="Loyer annuel d'annonce rapporté au prix d'achat médian, avant vacance, charges et impôts. Indicatif : les loyers d'annonce dépassent souvent les loyers signés."
						icon="star"

						value={formatOptional(rents.grossYield, formatPercent)}
					/>
				</Grid>
			)}
		</Stack>
	);
};

const toTenThousand = (count: number, population: number) => {
	return population <= 0 ? undefined : (count * 10_000) / population;
};

type HistoryRow = { apartments: number | undefined; houses: number | undefined; year: number };

const getEvolution = (history: readonly HistoryRow[], market: "apartments" | "houses") => {
	const points = history.flatMap((row) => {
		const value = row[market];

		return value === undefined ? [] : [{ value, year: row.year }];
	});

	const first = points.at(0);
	const last = points.at(-1);

	return first === undefined || last === undefined || first.year === last.year || first.value <= 0
		? undefined
		: {
				change: ((last.value - first.value) / first.value) * 100,
				firstYear: first.year,
				lastYear: last.year,
			};
};

const formatEvolution = (evolution: ReturnType<typeof getEvolution>) => {
	return evolution === undefined
		? undefined
		: `${evolution.change > 0 ? "+" : ""}${evolution.change.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} %`;
};

const formatPrice = (value: number | undefined) => {
	return value === undefined ? "—" : formatEuros(value);
};

const formatRent = (value: number | undefined) => {
	return value === undefined
		? "—"
		: `${value.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} €`;
};

const PriceHistory = ({
	realEstate,
	rents,
}: {
	realEstate: RealEstateOutput | undefined;
	rents: RentsOutput | undefined;
}) => {
	const sales = realEstate?.history ?? [];
	const rentHistory = rents?.history ?? [];

	const figures = [
		{ label: "Prix des maisons", history: sales, icon: "star", market: "houses" },
		{ label: "Prix des appartements", history: sales, icon: "star", market: "apartments" },
		{ label: "Loyer des maisons", history: rentHistory, icon: "calendar", market: "houses" },
		{
			label: "Loyer des appartements",
			history: rentHistory,
			icon: "calendar",
			market: "apartments",
		},
	] as const;

	return (
		<Stack
			alignItems="stretch"
			gap={4}
		>
			<Grid
				gap={4}
				minColumnWidth={KEY_FIGURE_MIN_WIDTH}
			>
				{figures.map(({ label, history, icon, market }) => {
					const evolution = getEvolution(history, market);

					return (
						<KeyFigure
							key={label}
							label={label}
							hint={
								evolution === undefined
									? undefined
									: `Entre ${evolution.firstYear} et ${evolution.lastYear}. Un prix ou un loyer en hausse renchérit l'achat ou la location ; une baisse peut aider un acquéreur mais signaler un marché moins demandé.`
							}
							icon={icon}
							value={formatEvolution(evolution)}
						/>
					);
				})}
			</Grid>
			{sales.length > 0 && (
				<ScrollableTable
					columns={[
						{
							key: "year",
							label: "Prix médian au m²",
							render: (row) => {
								return String(row.year);
							},
						},
						{
							key: "houses",
							label: "Maisons",
							render: (row) => {
								return formatPrice(row.houses);
							},
						},
						{
							key: "apartments",
							label: "Appartements",
							render: (row) => {
								return formatPrice(row.apartments);
							},
						},
					]}
					isFixedLayout
					rows={[...sales]}
				/>
			)}
			{rentHistory.length > 0 && (
				<ScrollableTable
					columns={[
						{
							key: "year",
							label: "Loyer au m² par mois",
							render: (row) => {
								return String(row.year);
							},
						},
						{
							key: "houses",
							label: "Maisons",
							render: (row) => {
								return formatRent(row.houses);
							},
						},
						{
							key: "apartments",
							label: "Appartements",
							render: (row) => {
								return formatRent(row.apartments);
							},
						},
					]}
					isFixedLayout
					rows={[...rentHistory]}
				/>
			)}
			<Typography variant="caption">
				Prix : médiane des ventes de l&apos;année (DVF), un millésime peut être masqué quand
				les ventes sont trop peu nombreuses. Loyers : loyers d&apos;annonce prédits par la
				carte des loyers de chaque édition, comparables d&apos;une année à l&apos;autre.
			</Typography>
		</Stack>
	);
};

const Education = ({ education }: { education: EducationOutput }) => {
	const medians = useContext(NationalMediansContext);

	const levels = [
		{
			label: "Diplôme du supérieur (bac+2 et plus)",
			metric: "education.higher",
			share: education.higherEducationShare,
		},
		{ label: "Baccalauréat", metric: undefined, share: education.baccalaureateShare },
		{ label: "CAP, BEP ou brevet", metric: undefined, share: education.secondaryShare },
		{
			label: "Aucun diplôme ou certificat d'études",
			metric: "education.noDiploma",
			share: education.noDiplomaShare,
		},
	] as const;

	return (
		<LabeledBlock label={`Recensement ${education.year}`}>
			<Stack
				alignItems="stretch"
				gap={4}
			>
				{levels.map(({ label, metric, share }) => {
					const comparison =
						metric === undefined
							? undefined
							: getMetricComparison(metric, share, medians);

					return (
						<Stack
							key={label}
							alignItems="stretch"
							gap={2}
						>
							<Progress
								label={label}
								value={Math.round(share)}
							/>
							<ComparisonLine comparison={comparison} />
						</Stack>
					);
				})}
			</Stack>
		</LabeledBlock>
	);
};

const SEISMIC_ZONES: Record<
	number,
	{ label: string; variant: NonNullable<BadgeProps["variant"]> }
> = {
	1: { label: "très faible", variant: "success" },
	2: { label: "faible", variant: "success" },
	3: { label: "modérée", variant: "warning" },
	4: { label: "moyenne", variant: "danger" },
	5: { label: "forte", variant: "danger" },
};

const CLAY_EXPOSURES: Record<
	ClayShrinkSwellExposure,
	{ label: string; variant: NonNullable<BadgeProps["variant"]> }
> = {
	high: { label: "fort", variant: "danger" },
	low: { label: "faible", variant: "success" },
	medium: { label: "moyen", variant: "warning" },
	none: { label: "non exposée", variant: "success" },
};

const RADON_POTENTIALS: Record<
	number,
	{ label: string; variant: NonNullable<BadgeProps["variant"]> }
> = {
	1: { label: "faible", variant: "success" },
	2: { label: "faible avec facteurs aggravants", variant: "warning" },
	3: { label: "significatif", variant: "danger" },
};

const RISK_MAP_ZOOM = 12;

// The interactive map of Géorisques is a BRGM viewer (MapStore) that centers on `center` (lon,lat).
const getRiskMapUrl = (center: CityProfileOutput["center"]) => {
	if (center === undefined) {
		return "https://www.georisques.gouv.fr/cartes-interactives";
	}

	return `https://agdvp.brgm.fr/#/context/georisques_global?center=${center.longitude},${center.latitude}&zoom=${RISK_MAP_ZOOM}`;
};

const NaturalRisks = ({
	center,
	naturalRisks,
}: {
	center: CityProfileOutput["center"];
	naturalRisks: NaturalRisksOutput;
}) => {
	const seismic =
		naturalRisks.seismicZone === undefined
			? undefined
			: SEISMIC_ZONES[naturalRisks.seismicZone];

	const clay =
		naturalRisks.clayShrinkSwellExposure === undefined
			? undefined
			: CLAY_EXPOSURES[naturalRisks.clayShrinkSwellExposure];

	const radon =
		naturalRisks.radonPotential === undefined
			? undefined
			: RADON_POTENTIALS[naturalRisks.radonPotential];

	return (
		<Stack
			alignItems="stretch"
			gap={4}
		>
			<Grid
				gap={4}
				minColumnWidth={KEY_FIGURE_MIN_WIDTH}
			>
				<KeyFigure
					label="Sismicité"
					footer={
						seismic === undefined ? undefined : (
							<RiskBadge
								label={`Sismicité ${seismic.label}`}
								variant={seismic.variant}
							/>
						)
					}
					hint="Zonage sismique réglementaire, de 1 à 5 : il fixe les règles de construction parasismique."
					icon="alertTriangle"
					value={formatOptional(naturalRisks.seismicZone, (zone) => {
						return `Zone ${zone}`;
					})}
				/>
				<KeyFigure
					label="Retrait-gonflement des argiles"
					footer={
						clay === undefined ? undefined : (
							<RiskBadge
								label={`Aléa ${clay.label}`}
								variant={clay.variant}
							/>
						)
					}
					hint="Un sol argileux se rétracte à la sécheresse et gonfle à la pluie, ce qui peut fissurer les fondations."
					icon="droplet"
					value={clay === undefined ? undefined : capitalize(clay.label)}
				/>
				<KeyFigure
					label="Potentiel radon"
					footer={
						radon === undefined ? undefined : (
							<RiskBadge
								label={`Potentiel ${radon.label}`}
								variant={radon.variant}
							/>
						)
					}
					hint="Catégorie de 1 à 3 selon l'émission de radon du sol, un gaz à prendre en compte pour la ventilation."
					icon="bolt"
					value={formatOptional(naturalRisks.radonPotential, (category) => {
						return `Catégorie ${category}`;
					})}
				/>
			</Grid>
			<Grid
				gap={4}
				minColumnWidth={KEY_FIGURE_MIN_WIDTH}
			>
				<KeyFigure
					label="Catastrophes naturelles"
					compare={{ metric: "disasters", value: naturalRisks.naturalDisasterCount }}
					hint={`Reconnaissances CatNat recensées depuis la création du régime en 1982${naturalRisks.naturalDisasterEvents?.at(-1) === undefined ? "" : ` ; premier événement recensé ici : ${naturalRisks.naturalDisasterEvents.at(-1)?.date}`}. Un nombre élevé traduit davantage de reconnaissances passées ; plusieurs peuvent concerner un même événement. Ce n'est pas un risque par parcelle.`}
					icon="alertOctagon"
					value={formatOptional(naturalRisks.naturalDisasterCount, formatInteger)}
				/>
				{naturalRisks.hazards.length === 0 ? (
					<Card
						description="Aucun risque majeur recensé."
						eyebrow="Risques recensés"
						icon="alertTriangle"
					/>
				) : (
					<Card
						eyebrow="Risques recensés"
						icon="alertTriangle"
					>
						<Stack
							flexWrap="wrap"
							gap={2}
							orientation="horizontal"
						>
							{naturalRisks.hazards.map((hazard) => {
								return (
									<Badge
										key={hazard}
										icon="alertTriangle"
										variant="warning"
									>
										{hazard}
									</Badge>
								);
							})}
						</Stack>
					</Card>
				)}
			</Grid>
			{naturalRisks.naturalDisasterEvents !== undefined &&
				naturalRisks.naturalDisasterEvents.length > 0 && (
					<ScrollableTable
						columns={[
							{
								key: "date",
								label: "Début de l'événement",
								render: (row) => {
									return row.date;
								},
							},
							{
								key: "hazard",
								label: "Phénomène reconnu",
								render: (row) => {
									return row.hazard;
								},
							},
						]}
						rows={naturalRisks.naturalDisasterEvents.map((event) => {
							return { date: event.date, hazard: event.hazard };
						})}
					/>
				)}
			<Callout
				title="Avant de construire"
				variant="warning"
			>
				Consultez l’état des risques de votre future parcelle sur Géorisques et le plan
				local d’urbanisme (PLU) en mairie. Dans les zones exposées au retrait-gonflement des
				argiles, une étude géotechnique est obligatoire lors de la vente d’un terrain
				constructible.
			</Callout>
			<Card
				description="Situez les risques recensés sur la carte interactive de Géorisques, centrée sur la commune."
				eyebrow="Carte des risques"
				footer={
					<Link
						href={getRiskMapUrl(center)}
						isExternal
					>
						Voir les risques sur la carte Géorisques
					</Link>
				}
				icon="alertTriangle"
			/>
		</Stack>
	);
};

const RiskBadge = ({
	label,
	variant,
}: {
	label: string;
	variant: NonNullable<BadgeProps["variant"]>;
}) => {
	return (
		<Stack orientation="horizontal">
			<Badge variant={variant}>{label}</Badge>
		</Stack>
	);
};

const capitalize = (text: string) => {
	return `${text.charAt(0).toUpperCase()}${text.slice(1)}`;
};

const describeCity = ({ code, department, intercommunality, region }: CityProfileOutput) => {
	return [
		region === undefined ? undefined : `Région ${region.name}`,
		`Département ${department.name} (${department.code})`,
		intercommunality?.name,
		`Code INSEE ${code}`,
	]
		.filter((part) => {
			return part !== undefined;
		})
		.join(" · ");
};
