import { Callout, Card, Grid, Progress, Stack, Typography } from "@adbayb/design-system";
import { useContext } from "react";
import type { GetCityProfilesPort, HousingZone } from "../../../../hexagon";
import {
	KeyFigure,
	LabeledBlock,
	NationalMediansContext,
	UNAVAILABLE_LABEL,
	CellComparison,
	ScrollableTable,
} from "./data-display";
import {
	formatArea,
	formatDate,
	formatEuros,
	formatInteger,
	formatOptional,
	formatPercent,
	yearHint,
} from "./format";
import { getFacilityComparison, getOffenceComparison } from "./national-medians";

type AgeOutput = NonNullable<CityProfileOutput["age"]>;

type BroadbandOutput = NonNullable<CityProfileOutput["broadband"]>;

type CityProfileOutput = Awaited<ReturnType<GetCityProfilesPort["getCityProfiles"]>>[number];

type CrimeOutput = NonNullable<CityProfileOutput["crime"]>;

type DevelopmentTaxOutput = NonNullable<CityProfileOutput["developmentTax"]>;

type FacilityKind = keyof NonNullable<CityProfileOutput["localServices"]>["facilityCounts"];

type HousingOutput = NonNullable<CityProfileOutput["housing"]>;

type LandPricesOutput = NonNullable<CityProfileOutput["landPrices"]>;

type LocalServicesOutput = NonNullable<CityProfileOutput["localServices"]>;

type PlanningDocumentKind = NonNullable<CityProfileOutput["planningDocument"]>["kind"];

type PlanningDocumentOutput = NonNullable<CityProfileOutput["planningDocument"]>;

type PopulationTrendOutput = NonNullable<CityProfileOutput["populationTrend"]>;

const PLANNING_DOCUMENT_LABELS: Readonly<Record<PlanningDocumentKind, string>> = {
	CC: "Carte communale",
	PLU: "Plan local d'urbanisme (PLU)",
	PLUi: "Plan local d'urbanisme intercommunal (PLUi)",
	POS: "Plan d'occupation des sols (POS)",
	RNU: "Règlement national d'urbanisme (RNU)",
};

type BuildingProps = {
	developmentTax: DevelopmentTaxOutput | undefined;
	housingZone: HousingZone | undefined;
	landPrices: LandPricesOutput | undefined;
	planningDocument: PlanningDocumentOutput | undefined;
};

export const Building = ({
	developmentTax,
	housingZone,
	landPrices,
	planningDocument,
}: BuildingProps) => {
	return (
		<Stack
			alignItems="stretch"
			gap={8}
		>
			<BuildingFigures
				developmentTax={developmentTax}
				housingZone={housingZone}
				landPrices={landPrices}
			/>
			{planningDocument !== undefined && (
				<LabeledBlock label="Document d'urbanisme">
					<Stack gap={2}>
						<Typography variant="body">
							{PLANNING_DOCUMENT_LABELS[planningDocument.kind]}
						</Typography>
						<Typography variant="caption">
							{planningDocument.approvalDate === undefined
								? "Règles de constructibilité applicables à la commune."
								: `En vigueur, approuvé le ${formatDate(planningDocument.approvalDate)}.`}
						</Typography>
					</Stack>
				</LabeledBlock>
			)}
			{developmentTax?.estimate !== undefined && (
				<Callout title="Estimation de la taxe d'aménagement">
					{`Pour une maison de ${formatInteger(developmentTax.estimate.floorArea)} m² de surface taxable en résidence principale, la part communale de la taxe d'aménagement s'élèverait à environ ${formatEuros(developmentTax.estimate.amount)}, payable une fois après l'achèvement des travaux. S'y ajoutent la part départementale, la redevance d'archéologie préventive et, en Île-de-France, la part régionale.`}
				</Callout>
			)}
			{housingZone !== undefined && (
				<Typography variant="caption">
					La zone ABC détermine les plafonds de ressources et le montant du prêt à taux
					zéro (PTZ) pour une construction neuve.
				</Typography>
			)}
		</Stack>
	);
};

const BuildingFigures = ({
	developmentTax,
	housingZone,
	landPrices,
}: Omit<BuildingProps, "planningDocument">) => {
	if (
		landPrices === undefined &&
		developmentTax?.baseRate === undefined &&
		housingZone === undefined
	) {
		return;
	}

	return (
		<Grid minColumnWidth="14rem">
			<KeyFigure
				label="Terrain à bâtir : prix médian"
				compare={{
					metric: "landPrice.median",
					value: landPrices?.medianPricePerSquareMeter,
				}}
				hint={
					landPrices === undefined
						? "Données indisponibles ou moins de 3 ventes de terrains récentes."
						: `${formatInteger(landPrices.salesCount)} ventes de ${landPrices.fromYear} à ${landPrices.toYear}`
				}
				icon="grid"

				value={formatOptional(landPrices?.medianPricePerSquareMeter, (value) => {
					return `${formatEuros(value)} / m²`;
				})}
			/>
			<KeyFigure
				label="Surface médiane des terrains"
				compare={{
					metric: "landPrice.plotArea",
					value: landPrices?.medianPlotArea,
				}}
				hint="Parcelles de 150 à 3 000 m² : une surface élevée indique des terrains vendus généralement plus grands."
				icon="box"

				value={formatOptional(landPrices?.medianPlotArea, (value) => {
					return `${formatInteger(value)} m²`;
				})}
			/>
			<KeyFigure
				label="Taxe d'aménagement (commune)"
				compare={{ metric: "tax.development", value: developmentTax?.baseRate }}
				hint={
					developmentTax?.maxSectorRate === undefined
						? `${yearHint(developmentTax?.year) ?? ""} Un taux plus élevé augmente la part communale de la taxe.`
						: `Jusqu'à ${formatPercent(developmentTax.maxSectorRate)} dans certains secteurs ; un taux plus élevé augmente la taxe.`
				}
				icon="pencil"

				value={formatOptional(developmentTax?.baseRate, formatPercent)}
			/>
			<KeyFigure
				label="Zone ABC"
				hint="Tension du marché du logement, de A bis (très tendu) à C"
				icon="star"

				value={housingZone === undefined ? undefined : `Zone ${toZoneLabel(housingZone)}`}
			/>
		</Grid>
	);
};

const FACILITY_LABELS: Readonly<Record<FacilityKind, string>> = {
	bakery: "Boulangeries",
	childcare: "Crèches et accueil du jeune enfant",
	dentist: "Chirurgiens-dentistes",
	gendarmerie: "Gendarmeries",
	generalPractitioner: "Médecins généralistes",
	hospital: "Établissements de soins de courte durée",
	pharmacy: "Pharmacies",
	police: "Commissariats et services de police",
	postOffice: "Bureaux de poste",
	supermarket: "Supermarchés et hypermarchés",
	swimmingPool: "Piscines",
	trainStation: "Gares",
};

type ServicesProps = {
	broadband: BroadbandOutput | undefined;
	localServices: LocalServicesOutput | undefined;
	population: number;
};

export const Services = ({ broadband, localServices, population }: ServicesProps) => {
	const medians = useContext(NationalMediansContext);

	return (
		<Stack
			alignItems="stretch"
			gap={8}
		>
			<KeyFigure
				label="Locaux raccordables à la fibre"
				compare={{ metric: "broadband.fibre", value: broadband?.fibreCoverageShare }}
				hint={
					broadband === undefined
						? undefined
						: `${formatInteger(broadband.premises)} locaux, au ${formatDate(broadband.date)}. Une part élevée indique une couverture plus large, sans garantir l'éligibilité d'une adresse.`
				}
				icon="bolt"

				value={formatOptional(broadband?.fibreCoverageShare, formatPercent)}
			/>
			{localServices === undefined ? (
				<Typography variant="caption">
					Équipements : {UNAVAILABLE_LABEL.toLowerCase()}
				</Typography>
			) : (
				<ScrollableTable
					columns={[
						{
							key: "label",
							label: `Équipement (${localServices.year})`,
							render: (row) => {
								return row.label;
							},
						},
						{
							key: "count",
							label: "Nombre",
							render: (row) => {
								return (
									<>
										{row.count}
										<CellComparison comparison={row.comparison} />
									</>
								);
							},
						},
					]}
					rows={Object.entries(FACILITY_LABELS).map(([kind, label]) => {
						const count = localServices.facilityCounts[kind as FacilityKind];
						const comparison = getFacilityComparison(kind, count, population, medians);

						return {
							label,
							comparison,
							count: formatInteger(count),
						};
					})}
				/>
			)}
		</Stack>
	);
};

type PopulationAndHousingProps = {
	age: AgeOutput | undefined;
	areaKm2: number | undefined;
	density: number | undefined;
	housing: HousingOutput | undefined;
	population: number;
	populationTrend: PopulationTrendOutput | undefined;
};

export const PopulationAndHousing = ({
	age,
	areaKm2,
	density,
	housing,
	population,
	populationTrend,
}: PopulationAndHousingProps) => {
	return (
		<Stack
			alignItems="stretch"
			gap={4}
		>
			<Grid minColumnWidth="14rem">
				<KeyFigure
					label="Population"
					compare={{ metric: "population", value: population }}
					icon="heart"
					value={`${formatInteger(population)} hab.`}
				/>
				<KeyFigure
					label="Densité"
					compare={{ metric: "density", value: density }}
					hint={areaKm2 === undefined ? undefined : `Superficie : ${formatArea(areaKm2)}`}
					icon="grid"
					value={density === undefined ? undefined : `${formatInteger(density)} hab./km²`}
				/>
				<KeyFigure
					label="Évolution de la population"
					compare={{ metric: "population.trend", value: populationTrend?.changeRate }}
					hint={
						populationTrend === undefined
							? undefined
							: `De ${formatInteger(populationTrend.fromPopulation)} (${populationTrend.fromYear}) à ${formatInteger(populationTrend.toPopulation)} (${populationTrend.toYear}), soit ${formatSignedPercent(populationTrend.annualChangeRate)} par an`
					}
					icon="heart"

					value={formatOptional(populationTrend?.changeRate, formatSignedPercent)}
				/>
				<KeyFigure
					label="Part de maisons"
					compare={{ metric: "housing.houseShare", value: housing?.houseShare }}
					hint={
						housing === undefined
							? undefined
							: `${formatInteger(housing.dwellings)} logements en ${housing.year}. Une part élevée indique davantage de maisons dans le parc.`
					}
					icon="box"

					value={formatOptional(housing?.houseShare, formatPercent)}
				/>
				<KeyFigure
					label="Propriétaires occupants"
					compare={{
						metric: "housing.ownerOccupied",
						value: housing?.ownerOccupiedShare,
					}}
					hint="Part des résidences principales occupées par leur propriétaire ; une part élevée indique une propriété occupante plus fréquente."
					icon="check"

					value={formatOptional(housing?.ownerOccupiedShare, formatPercent)}
				/>
				<KeyFigure
					label="Logements vacants"
					compare={{ metric: "housing.vacancy", value: housing?.vacancyShare }}
					hint="Part de logements inoccupés ; peut refléter un marché moins tendu, sans le démontrer à elle seule."
					icon="minus"

					value={formatOptional(housing?.vacancyShare, formatPercent)}
				/>
				<KeyFigure
					label="Résidences secondaires"
					compare={{
						metric: "housing.secondaryResidence",
						value: housing?.secondaryResidenceShare,
					}}
					hint={`Part du parc réservée aux séjours occasionnels ; une part élevée indique davantage de résidences secondaires. ${yearHint(housing?.year) ?? ""}`}
					icon="calendar"

					value={formatOptional(housing?.secondaryResidenceShare, formatPercent)}
				/>
				<KeyFigure
					label="Locations dans le parc social"
					compare={{ metric: "housing.socialRental", value: housing?.socialRentalShare }}
					hint="Part des résidences principales louées vides dans le parc social : une part élevée indique que ce mode d'occupation est plus fréquent. Ce n'est pas le total du parc social."
					icon="box"

					value={formatOptional(housing?.socialRentalShare, formatPercent)}
				/>
			</Grid>
			{age !== undefined && <AgeStructure age={age} />}
		</Stack>
	);
};

const AGE_GROUPS = [
	{
		label: "Moins de 15 ans",
		share: (age: AgeOutput) => {
			return age.under15Share;
		},
	},
	{
		label: "15 à 24 ans",
		share: (age: AgeOutput) => {
			return age.from15to24Share;
		},
	},
	{
		label: "25 à 39 ans",
		share: (age: AgeOutput) => {
			return age.from25to39Share;
		},
	},
	{
		label: "40 à 54 ans",
		share: (age: AgeOutput) => {
			return age.from40to54Share;
		},
	},
	{
		label: "55 à 64 ans",
		share: (age: AgeOutput) => {
			return age.from55to64Share;
		},
	},
	{
		label: "65 à 79 ans",
		share: (age: AgeOutput) => {
			return age.from65to79Share;
		},
	},
	{
		label: "80 ans et plus",
		share: (age: AgeOutput) => {
			return age.from80Share;
		},
	},
] as const;

const AgeStructure = ({ age }: { age: AgeOutput }) => {
	return (
		<Stack
			alignItems="stretch"
			gap={4}
		>
			<Grid minColumnWidth="14rem">
				<KeyFigure
					label="Moins de 20 ans"
					compare={{ metric: "age.under20", value: age.under20Share }}
					hint={`Part des jeunes dans la population. ${yearHint(age.year) ?? ""}`}
					icon="heart"
					value={formatPercent(age.under20Share)}
				/>
				<KeyFigure
					label="65 ans et plus"
					compare={{ metric: "age.senior", value: age.seniorShare }}
					hint="Part des seniors dans la population."
					icon="heart"
					value={formatPercent(age.seniorShare)}
				/>
				<KeyFigure
					label="Indice de jeunesse"
					compare={{ metric: "age.youthIndex", value: age.youthIndex }}
					hint="Nombre de personnes de moins de 20 ans pour 100 personnes de 65 ans ou plus : au-dessus de 100, les jeunes sont plus nombreux que les seniors."
					icon="sparkle"
					value={formatOptional(age.youthIndex, (index) => {
						return `${formatInteger(index)} pour 100`;
					})}
				/>
			</Grid>
			<Card
				description="Part de chaque tranche d'âge dans la population, au recensement."
				eyebrow="Répartition par âge"
				icon="assign"
			>
				<Stack
					alignItems="stretch"
					gap={4}
				>
					{AGE_GROUPS.map(({ label, share }) => {
						return (
							<Progress
								key={label}
								label={label}
								value={Math.round(share(age))}
							/>
						);
					})}
				</Stack>
			</Card>
		</Stack>
	);
};

export const Safety = ({ crime }: { crime: CrimeOutput }) => {
	const medians = useContext(NationalMediansContext);

	return (
		<Stack
			alignItems="stretch"
			gap={8}
		>
			<ScrollableTable
				columns={[
					{
						key: "label",
						label: `Infraction (${crime.year})`,
						render: (row) => {
							return row.label;
						},
					},
					{
						key: "count",
						label: "Faits constatés",
						render: (row) => {
							return row.count;
						},
					},
					{
						key: "rate",
						label: "Taux pour 1 000",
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
				rows={crime.offences.map((offence) => {
					const comparison = getOffenceComparison(
						offence.label,
						offence.ratePerThousand,
						medians,
					);

					return {
						label: offence.label,
						comparison,
						count: formatOptional(offence.count, formatInteger) ?? "Non diffusé",
						rate:
							formatOptional(offence.ratePerThousand, (value) => {
								return value.toLocaleString("fr-FR", { maximumFractionDigits: 1 });
							}) ?? "Non diffusé",
					};
				})}
			/>
			<Typography variant="caption">
				Taux pour 1 000 habitants, ou pour 1 000 logements pour les cambriolages. Les petits
				effectifs ne sont pas diffusés afin de préserver le secret statistique.
			</Typography>
		</Stack>
	);
};

const formatSignedPercent = (value: number) => {
	return `${value > 0 ? "+" : ""}${formatPercent(value)}`;
};

const toZoneLabel = (zone: HousingZone) => {
	return zone === "Abis" ? "A bis" : zone;
};
