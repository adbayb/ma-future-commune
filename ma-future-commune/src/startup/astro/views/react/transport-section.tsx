import { Stack, Typography } from "@adbayb/design-system";
import type { Transport } from "../../../../hexagon";
import { DataSubSection, UNAVAILABLE_LABEL, ScrollableTable } from "./data-display";

const CURRENT_SOURCE = "https://data.iledefrance-mobilites.fr/explore/dataset/arrets-lignes/";
const PLANNED_SOURCE = "https://data.iledefrance-mobilites.fr/explore/dataset/projets_arrets_idf/";
const SNCF_SOURCE = "https://www.data.gouv.fr/datasets/horaires-sncf/";
const SNCF_STATIONS_SOURCE = "https://www.data.gouv.fr/datasets/gares-de-voyageurs-1/";

const SNCF_SOURCES = [
	{ label: "Horaires SNCF", href: SNCF_SOURCE },
	{ label: "Gares de voyageurs SNCF", href: SNCF_STATIONS_SOURCE },
];

const REGIONAL_SOURCES = [
	{ label: "Lignes et arrêts, Île-de-France Mobilités", href: CURRENT_SOURCE },
	{ label: "Stations en projet, Île-de-France Mobilités", href: PLANNED_SOURCE },
];

export const TransportSection = ({ transport }: { transport: Transport | undefined }) => {
	let sources = [...SNCF_SOURCES, ...REGIONAL_SOURCES];

	if (transport !== undefined) {
		sources = transport.source === "sncf" ? SNCF_SOURCES : REGIONAL_SOURCES;
	}

	return (
		<DataSubSection
			id="transports"
			title="Transports ferroviaires"
			description="Lignes et stations situées dans la commune. La desserte des communes voisines n'est pas incluse."
			sources={sources}
		>
			{transport === undefined ? (
				<Typography variant="caption">
					Desserte détaillée indisponible ou non trouvée dans les sources consultées. Hors
					Île-de-France, seuls les trains SNCF sont recherchés.
				</Typography>
			) : (
				<TransportData transport={transport} />
			)}
		</DataSubSection>
	);
};

const TransportData = ({ transport }: { transport: Transport }) => {
	const isSncf = transport.source === "sncf";

	return (
		<Stack
			alignItems="stretch"
			gap={8}
		>
			{transport.lines.length === 0 ? (
				<Typography variant="body">
					Aucune station ferroviaire recensée dans la commune.
				</Typography>
			) : (
				<ScrollableTable
					columns={[
						{
							key: "line",
							label: "Ligne",
							render: (row) => {
								return row.line;
							},
						},
						{
							key: "stations",
							label: "Stations",
							render: (row) => {
								return row.stations;
							},
						},
					]}
					rows={transport.lines.map((line) => {
						return {
							line: `${line.mode} ${line.name}`,
							stations: line.stations.join(", "),
						};
					})}
				/>
			)}
			{isSncf ? (
				<Typography variant="caption">
					Trains SNCF prévus dans les horaires publiés pour les prochains mois. Les autres
					opérateurs, les métros, les tramways et les projets ne sont pas inclus.
				</Typography>
			) : (
				<>
					<Typography variant="body">
						Projets de stations de train, métro ou tramway :
					</Typography>
					<PlannedStations planned={transport.planned} />
				</>
			)}
			{!isSncf && (
				<Typography variant="caption">
					Un projet n&apos;est pas une desserte en service : son tracé et son calendrier
					peuvent évoluer.
				</Typography>
			)}
		</Stack>
	);
};

const PlannedStations = ({ planned }: { planned: Transport["planned"] }) => {
	if (planned === undefined) {
		return <Typography variant="caption">{UNAVAILABLE_LABEL}</Typography>;
	}

	if (planned.length === 0) {
		return (
			<Typography variant="caption">
				Aucun projet de station recensé dans la commune.
			</Typography>
		);
	}

	return (
		<ScrollableTable
			columns={[
				{
					key: "project",
					label: "Projet",
					render: (row) => {
						return row.project;
					},
				},
				{
					key: "station",
					label: "Station",
					render: (row) => {
						return row.station;
					},
				},
				{
					key: "status",
					label: "État",
					render: (row) => {
						return row.status;
					},
				},
			]}
			rows={planned.map((project) => {
				return { project: project.name, station: project.station, status: project.status };
			})}
		/>
	);
};
