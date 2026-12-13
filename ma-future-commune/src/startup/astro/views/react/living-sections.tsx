import { Callout, Grid, Stack, Typography } from "@adbayb/design-system";
import type { GetCityProfilesPort } from "../../../../hexagon";
import { DataSubSection, KeyFigure, LabeledBlock, ScrollableTable } from "./data-display";
import { DATA_SOURCES } from "./data-sources";
import { formatEuros, formatInteger, formatOptional, formatPercent, yearHint } from "./format";

type CityProfileOutput = Awaited<ReturnType<GetCityProfilesPort["getCityProfiles"]>>[number];

type ProfileProps = { profile: CityProfileOutput };

const FIGURE_MIN_WIDTH = "14rem";
// Beyond this distance, the station says little about the commune: warn instead of hiding.
const FAR_STATION_KM = 25;

const formatDecimal = (value: number) => {
	return value.toLocaleString("fr-FR", { maximumFractionDigits: 1 });
};

const formatYears = (value: number) => {
	return `${formatDecimal(value)} ans`;
};

const formatPerResident = (value: number) => {
	return `${formatEuros(value)} / habitant`;
};

export const FinancesSection = ({ profile }: ProfileProps) => {
	const { municipalFinances } = profile;

	return (
		<DataSubSection
			id="finances"
			title="Finances de la commune"
			description="Budget principal de la commune, en euros par habitant."
			sources={[
				{ label: "DGFiP : comptes des communes", href: DATA_SOURCES.municipalFinances },
			]}
		>
			{municipalFinances !== undefined && (
				<Grid
					gap={4}
					minColumnWidth={FIGURE_MIN_WIDTH}
				>
					<KeyFigure
						label="Dette"
						compare={{
							metric: "finances.debt",
							value: municipalFinances.debtPerResident,
						}}
						hint={`Encours au 31 décembre. ${yearHint(municipalFinances.year) ?? ""}`.trim()}
						icon="board"
						value={formatPerResident(municipalFinances.debtPerResident)}
					/>
					<KeyFigure
						label="Capacité de désendettement"
						compare={{
							metric: "finances.repaymentYears",
							value: municipalFinances.debtRepaymentYears,
						}}
						hint="Années d'épargne pour rembourser : sain sous 8 ans, critique au-delà de 12."
						icon="alertTriangle"
						value={
							municipalFinances.debtRepaymentYears === undefined
								? "Épargne négative"
								: formatYears(municipalFinances.debtRepaymentYears)
						}
					/>
					<KeyFigure
						label="Épargne brute"
						compare={{
							metric: "finances.savings",
							value: municipalFinances.grossSavingsPerResident,
						}}
						hint="Finance les investissements."
						icon="sparkle"
						value={formatPerResident(municipalFinances.grossSavingsPerResident)}
					/>
					<KeyFigure
						label="Investissement"
						compare={{
							metric: "finances.investment",
							value: municipalFinances.investmentPerResident,
						}}
						hint="Équipements de l'année, très variable."
						icon="pencil"
						value={formatPerResident(municipalFinances.investmentPerResident)}
					/>
				</Grid>
			)}
		</DataSubSection>
	);
};

export const HousingQualitySection = ({ profile }: ProfileProps) => {
	const { buildingPermits, energyPerformance } = profile;

	return (
		<DataSubSection
			id="energie-construction"
			title="Performance énergétique et construction neuve"
			description="Étiquettes énergétiques des logements diagnostiqués (surtout vendus ou loués) et permis de construire."
			sources={[
				{ label: "ADEME : DPE", href: DATA_SOURCES.energyPerformance },
				{ label: "SDES : Sitadel", href: DATA_SOURCES.buildingPermits },
			]}
		>
			{(energyPerformance !== undefined || buildingPermits !== undefined) && (
				<Grid
					gap={4}
					minColumnWidth={FIGURE_MIN_WIDTH}
				>
					<KeyFigure
						label="Passoires thermiques (F et G)"
						compare={{
							metric: "energy.thermalSieve",
							value: energyPerformance?.thermalSieveShare,
						}}
						hint={
							energyPerformance === undefined
								? undefined
								: `Sur ${formatInteger(energyPerformance.diagnosticCount)} diagnostics. G interdits à la location depuis 2025, F en 2028.`
						}
						icon="alertTriangle"
						value={formatOptional(energyPerformance?.thermalSieveShare, formatPercent)}
					/>
					<KeyFigure
						label="Logements très performants (A et B)"
						compare={{
							metric: "energy.efficient",
							value: getEfficientShare(energyPerformance),
						}}
						hint="Part des diagnostics."
						icon="sparkle"
						value={formatOptional(getEfficientShare(energyPerformance), formatPercent)}
					/>
					<KeyFigure
						label="Logements autorisés par an"
						hint={
							buildingPermits === undefined
								? undefined
								: `Moyenne ${buildingPermits.fromYear}-${buildingPermits.toYear}.`
						}
						icon="pencil"
						value={formatOptional(buildingPermits?.averagePerYear, formatInteger)}
					/>
					<KeyFigure
						label="Construction neuve"
						compare={{
							metric: "building.permitsPerThousand",
							value: buildingPermits?.perThousandDwellings,
						}}
						hint="Autorisés par an pour 1 000 logements."
						icon="grid"
						value={formatOptional(buildingPermits?.perThousandDwellings, formatDecimal)}
					/>
				</Grid>
			)}
		</DataSubSection>
	);
};

const getEfficientShare = (performance: CityProfileOutput["energyPerformance"]) => {
	if (performance === undefined || performance.diagnosticCount === 0) {
		return undefined;
	}

	const { A, B } = performance.dwellingsByClass;

	return ((A + B) * 100) / performance.diagnosticCount;
};

export const HealthSection = ({ profile }: ProfileProps) => {
	const { medicalAccess } = profile;

	return (
		<DataSubSection
			id="sante"
			title="Accès aux médecins"
			description="Accessibilité potentielle localisée (APL) : consultations de généraliste accessibles par an et par habitant."
			sources={[{ label: "DREES : APL", href: DATA_SOURCES.medicalAccess }]}
		>
			{medicalAccess !== undefined && (
				<Stack
					alignItems="stretch"
					gap={4}
				>
					<Grid
						gap={4}
						minColumnWidth={FIGURE_MIN_WIDTH}
					>
						<KeyFigure
							label="APL aux généralistes"
							compare={{ metric: "health.apl", value: medicalAccess.apl }}
							hint={yearHint(medicalAccess.year)}
							icon="heart"
							value={formatDecimal(medicalAccess.apl)}
						/>
						<KeyFigure
							label="APL hors médecins de plus de 65 ans"
							compare={{
								metric: "health.aplUnder65",
								value: medicalAccess.aplUnder65,
							}}
							hint="Un écart avec l'APL annonce des départs à la retraite."
							icon="alertTriangle"
							value={formatDecimal(medicalAccess.aplUnder65)}
						/>
					</Grid>
					{medicalAccess.isDesert && (
						<Callout
							title="Désert médical"
							variant="warning"
						>
							L&apos;APL est sous le seuil officiel de 2,5 consultations par an et par
							habitant.
						</Callout>
					)}
				</Stack>
			)}
		</DataSubSection>
	);
};

export const CommutingSection = ({ profile }: ProfileProps) => {
	const { commuting } = profile;

	return (
		<DataSubSection
			id="deplacements"
			title="Déplacements domicile-travail"
			description="Moyen de transport et lieu de travail des actifs occupés."
			sources={[{ label: "INSEE : mobilités professionnelles", href: DATA_SOURCES.insee }]}
		>
			{commuting !== undefined && (
				<Grid
					gap={4}
					minColumnWidth={FIGURE_MIN_WIDTH}
				>
					<KeyFigure
						label="Voiture"
						compare={{ metric: "commuting.car", value: commuting.carShare }}
						hint={`Part des actifs occupés. ${yearHint(commuting.year) ?? ""}`.trim()}
						icon="list"
						value={formatOptional(commuting.carShare, formatPercent)}
					/>
					<KeyFigure
						label="Transports en commun"
						compare={{
							metric: "commuting.publicTransport",
							value: commuting.publicTransportShare,
						}}
						icon="list"
						value={formatOptional(commuting.publicTransportShare, formatPercent)}
					/>
					<KeyFigure
						label="Marche et vélo"
						compare={{
							metric: "commuting.activeModes",
							value: commuting.activeModesShare,
						}}
						icon="list"
						value={formatOptional(commuting.activeModesShare, formatPercent)}
					/>
					<KeyFigure
						label="Travail dans la commune"
						compare={{ metric: "commuting.localWork", value: commuting.localWorkShare }}
						hint="Part des actifs occupés."
						icon="assign"
						value={formatOptional(commuting.localWorkShare, formatPercent)}
					/>
				</Grid>
			)}
		</DataSubSection>
	);
};

export const LivingEnvironmentSection = ({ profile }: ProfileProps) => {
	const { airQuality, climate, landCover } = profile;

	return (
		<DataSubSection
			id="cadre-de-vie"
			title="Cadre de vie"
			description="Occupation du sol, climat (station la plus proche) et qualité de l'air (partie des communes)."
			sources={[
				{ label: "Corine Land Cover (OFB)", href: DATA_SOURCES.landCover },
				{ label: "Cerema : consommation d'espaces", href: DATA_SOURCES.landConsumption },
				{ label: "Météo-France : fiches climatologiques", href: DATA_SOURCES.climate },
				{ label: "Atmo France", href: DATA_SOURCES.airQuality },
			]}
		>
			{(landCover !== undefined || climate !== undefined || airQuality !== undefined) && (
				<Stack
					alignItems="stretch"
					gap={8}
				>
					{landCover !== undefined && <LandCover landCover={landCover} />}
					{climate !== undefined && <ClimateFigures climate={climate} />}
					{airQuality !== undefined && <AirQualityFigures airQuality={airQuality} />}
				</Stack>
			)}
		</DataSubSection>
	);
};

const LandCover = ({ landCover }: { landCover: NonNullable<CityProfileOutput["landCover"]> }) => {
	const { consumptionPeriod } = landCover;

	return (
		<LabeledBlock
			label={`Occupation du sol (${landCover.year}, satellite)`}
			icon="grid"
		>
			<Grid
				gap={4}
				minColumnWidth={FIGURE_MIN_WIDTH}
			>
				<KeyFigure
					label="Espaces naturels et eau"
					compare={{
						metric: "land.natural",
						value: landCover.naturalShare + landCover.waterShare,
					}}
					hint="Forêts, landes, zones humides, eau."
					icon="sparkle"
					value={formatPercent(landCover.naturalShare + landCover.waterShare)}
				/>
				<KeyFigure
					label="Terres agricoles"
					compare={{ metric: "land.agricultural", value: landCover.agriculturalShare }}
					icon="grid"
					value={formatPercent(landCover.agriculturalShare)}
				/>
				<KeyFigure
					label="Surfaces artificialisées"
					compare={{
						metric: "land.artificialised",
						value: landCover.artificialisedShare,
					}}
					hint="Bâti, routes, zones industrielles."
					icon="box"
					value={formatPercent(landCover.artificialisedShare)}
				/>
				{consumptionPeriod !== undefined && (
					<KeyFigure
						label="Espaces consommés"
						compare={{ metric: "land.consumed", value: landCover.consumedShare }}
						hint={`Devenus bâtis, ${consumptionPeriod.firstYear}-${consumptionPeriod.lastYear}${landCover.consumedHectares === undefined ? "" : ` (${formatDecimal(landCover.consumedHectares)} ha)`}.`}
						icon="pencil"
						value={formatOptional(landCover.consumedShare, formatPercent)}
					/>
				)}
			</Grid>
		</LabeledBlock>
	);
};

const ClimateFigures = ({ climate }: { climate: NonNullable<CityProfileOutput["climate"]> }) => {
	const isFar = climate.stationDistanceKm > FAR_STATION_KM;

	return (
		<LabeledBlock
			label={`Climat (station de ${climate.stationName}, à ${formatInteger(climate.stationDistanceKm)} km, ${climate.period})`}
			icon="sparkle"
		>
			<Stack
				alignItems="stretch"
				gap={4}
			>
				<Grid
					gap={4}
					minColumnWidth={FIGURE_MIN_WIDTH}
				>
					<KeyFigure
						label="Ensoleillement"
						compare={{
							metric: "climate.sunshine",
							value: climate.sunshineHoursPerYear,
						}}
						hint="Heures de soleil par an."
						icon="sparkle"
						value={formatOptional(climate.sunshineHoursPerYear, (hours) => {
							return `${formatInteger(hours)} h / an`;
						})}
					/>
					<KeyFigure
						label="Jours de forte chaleur"
						compare={{ metric: "climate.hotDays", value: climate.hotDaysPerYear }}
						hint="Jours par an à 30 °C ou plus."
						icon="alertTriangle"
						value={formatOptional(climate.hotDaysPerYear, formatDecimal)}
					/>
					<KeyFigure
						label="Jours de gel"
						compare={{ metric: "climate.frostDays", value: climate.frostDaysPerYear }}
						icon="alertTriangle"
						value={formatOptional(climate.frostDaysPerYear, formatDecimal)}
					/>
					<KeyFigure
						label="Précipitations"
						compare={{ metric: "climate.rainfall", value: climate.annualRainfallMm }}
						icon="alertOctagon"
						value={`${formatInteger(climate.annualRainfallMm)} mm / an`}
					/>
				</Grid>
				{isFar && (
					<Typography variant="caption">
						Station éloignée : le relief ou la côte peuvent différer.
					</Typography>
				)}
			</Stack>
		</LabeledBlock>
	);
};

const AirQualityFigures = ({
	airQuality,
}: {
	airQuality: NonNullable<CityProfileOutput["airQuality"]>;
}) => {
	return (
		<LabeledBlock
			label={`Qualité de l'air (indice ATMO ${airQuality.year})`}
			icon="alertOctagon"
		>
			<Grid
				gap={4}
				minColumnWidth={FIGURE_MIN_WIDTH}
			>
				<KeyFigure
					label="Jours d'air mauvais"
					compare={{ metric: "air.badDays", value: airQuality.badDaysShare }}
					hint={`Sur ${formatInteger(airQuality.observedDays)} jours observés.`}
					icon="alertOctagon"
					value={formatOptional(airQuality.badDaysShare, formatPercent)}
				/>
				<KeyFigure
					label="Jours d'air bon ou moyen"
					compare={{ metric: "air.goodDays", value: airQuality.goodDaysShare }}
					icon="sparkle"
					value={formatOptional(airQuality.goodDaysShare, formatPercent)}
				/>
			</Grid>
		</LabeledBlock>
	);
};

export const ElectionSection = ({ profile }: ProfileProps) => {
	const { presidentialElection } = profile;

	return (
		<DataSubSection
			id="election"
			title={`Élection présidentielle ${presidentialElection?.year ?? ""}`.trim()}
			description="Résultats officiels des deux tours, à titre d'information : hors score."
			sources={[
				{ label: "Ministère de l'Intérieur", href: DATA_SOURCES.presidentialElection },
			]}
		>
			{presidentialElection !== undefined && presidentialElection.rounds.length > 0 && (
				<Grid
					gap={8}
					minColumnWidth="20rem"
				>
					{presidentialElection.rounds.map((round) => {
						return (
							<LabeledBlock
								key={round.round}
								label={`${round.round === 1 ? "1er" : "2d"} tour : participation ${formatPercent(round.turnout)}, blancs et nuls ${formatPercent(round.blankOrNullShare)}`}
								icon="list"
							>
								<ScrollableTable
									columns={[
										{
											key: "name",
											label: "Candidat",
											render: (row) => {
												return row.name;
											},
										},
										{
											key: "share",
											label: "Exprimés",
											render: (row) => {
												return row.share;
											},
										},
									]}
									rows={round.candidates.map((candidate) => {
										return {
											name: candidate.name,
											share: formatPercent(candidate.share),
										};
									})}
								/>
							</LabeledBlock>
						);
					})}
				</Grid>
			)}
		</DataSubSection>
	);
};

const ZONE_LABELS = { A: "très forte", B: "forte", C: "modérée", D: "faible" } as const;

const isOverseas = (code: string) => {
	return code.startsWith("97") || code.startsWith("98");
};

export const NoiseSection = ({ profile }: ProfileProps) => {
	const { aircraftNoise } = profile;
	const isCovered = !isOverseas(profile.code);

	return (
		<DataSubSection
			id="bruit"
			title="Bruit des avions"
			description="Plans d'exposition au bruit (PEB) des aérodromes : logements neufs restreints, confort et revente touchés."
			sources={[
				{ label: "DGAC : plans d'exposition au bruit", href: DATA_SOURCES.aircraftNoise },
			]}
		>
			{isCovered && (
				<Stack
					alignItems="stretch"
					gap={4}
				>
					{aircraftNoise === undefined ? (
						<Typography variant="body">
							Aucun plan d&apos;exposition au bruit connu pour cette commune.
						</Typography>
					) : (
						<>
							<Grid
								gap={4}
								minColumnWidth={FIGURE_MIN_WIDTH}
							>
								<KeyFigure
									label="Zone la plus exposée"
									hint={`Exposition ${ZONE_LABELS[aircraftNoise.zone]} (A la plus bruyante, D la plus faible).`}
									icon="alertOctagon"
									value={`Zone ${aircraftNoise.zone}`}
								/>
								<KeyFigure
									label="Aérodromes concernés"
									icon="bolt"
									value={aircraftNoise.airports.join(", ")}
								/>
								<KeyFigure
									label="Part de la commune dans la zone"
									hint="Estimation."
									icon="grid"
									value={`${formatInteger(aircraftNoise.exposedAreaPercentage)} %`}
								/>
							</Grid>
							{aircraftNoise.level >= 2 &&
								aircraftNoise.exposedAreaPercentage >= 2 && (
									<Callout
										title="Commune survolée"
										variant="warning"
									>
										Une partie de la commune est en zone {aircraftNoise.zone}{" "}
										d&apos;un plan d&apos;exposition au bruit : vérifiez le
										zonage de l&apos;adresse avant d&apos;acheter ou
										d&apos;investir.
									</Callout>
								)}
						</>
					)}
					<Typography variant="caption">
						Données de 2020, certains plans ont été révisés. Pas de zone n&apos;exclut
						pas un survol ; bruit routier et ferroviaire non couvert.
					</Typography>
				</Stack>
			)}
		</DataSubSection>
	);
};
