import { Badge, Box, Link, Progress, Section, Stack, Typography } from "@adbayb/design-system";
import type { IconName } from "@adbayb/design-system";
import { DATA_SOURCES } from "./data-sources";
import { SCORE_BANDS } from "./score-bands";

type Profile = {
	id: string;
	title: string;
	description: string;
	/** Weight of each indicator, in percent of the profile total (100). */
	criteria: readonly (readonly [label: string, weight: number])[];
	icon: IconName;
};

export const SCORE_PROFILES: readonly Profile[] = [
	{
		id: "acheteur",
		title: "Score acheteur",
		description:
			"Pour qui veut acheter : le coût de la propriété (taxe, prix, dette de la commune, performance énergétique) pèse le plus, suivi de la sécurité, de la santé, de la famille, des risques et du cadre de vie.",
		criteria: [
			["Taxe foncière bâtie", 19],
			["Prix médian au mètre carré", 15],
			["Cambriolages de logement", 11],
			["Capacité de désendettement de la commune", 6],
			["Médecins généralistes", 5],
			["Passoires thermiques (étiquettes F et G)", 5],
			["Accès aux médecins (APL)", 4],
			["Aléas physiques (séisme, retrait-gonflement des argiles)", 4],
			["Bruit des avions (plans d'exposition au bruit)", 4],
			["Crèches", 4],
			["Pharmacies", 4],
			["Établissements scolaires", 4],
			["Arrêtés de catastrophe naturelle", 3],
			["Couverture en fibre", 3],
			["Dentistes", 3],
			["Espaces naturels et eau", 2],
			["Part de la voiture dans les trajets domicile-travail", 2],
			["Ensoleillement", 1],
			["Jours de forte chaleur", 1],
		],
		icon: "box",
	},
	{
		id: "locataire",
		title: "Score locataire",
		description:
			"Pour qui veut louer : pas de taxe foncière, mais le loyer, l'emploi, la sécurité, les transports, la voiture, les commerces du quotidien, la santé et la performance énergétique.",
		criteria: [
			["Loyer d'annonce au mètre carré", 16],
			["Taux de chômage", 16],
			["Cambriolages de logement", 12],
			["Part de logements sociaux", 8],
			["Gares", 7],
			["Supermarchés", 6],
			["Couverture en fibre", 4],
			["Passoires thermiques (étiquettes F et G)", 4],
			["Accès aux médecins (APL)", 3],
			["Bruit des avions (plans d'exposition au bruit)", 3],
			["Construction neuve", 3],
			["Médecins généralistes", 3],
			["Part de la voiture dans les trajets domicile-travail", 3],
			["Pharmacies", 3],
			["Établissements scolaires", 3],
			["Crèches", 2],
			["Dentistes", 2],
			["Jours de forte chaleur", 2],
		],
		icon: "heart",
	},
	{
		id: "investisseur",
		title: "Score investisseur",
		description:
			"Pour qui veut investir : le rendement brut (loyer annuel d'annonce rapporté au prix d'achat, avant vacance, charges et impôts), puis la demande, la solvabilité des locataires, le risque de rénovation des passoires thermiques (interdites à la location) et la dette de la commune (impôts futurs).",
		criteria: [
			["Rendement locatif brut", 17],
			["Tension du marché du logement (zonage A bis à C)", 17],
			["Évolution de la population sur dix ans", 12],
			["Logements vacants", 9],
			["Taxe foncière bâtie", 9],
			["Passoires thermiques (étiquettes F et G)", 6],
			["Niveau de vie médian", 5],
			["Bruit des avions (plans d'exposition au bruit)", 4],
			["Capacité de désendettement de la commune", 4],
			["Prix d'entrée au mètre carré", 4],
			["Taux de chômage", 4],
			["Taux de pauvreté", 4],
			["Aléas physiques (séisme, retrait-gonflement des argiles)", 3],
			["Arrêtés de catastrophe naturelle", 2],
		],
		icon: "bolt",
	},
];

const VISIBLE_CRITERIA_COUNT = 8;

export const ScoreMethod = ({ baseUrl }: { baseUrl: string }) => {
	return (
		<Stack
			alignItems="stretch"
			gap="none"
		>
			<Section
				id="lecture"
				title="Comment lire un score"
				description="Un indice relatif sur 100, qui situe la commune parmi toutes les communes couvertes."
				icon="info"
			>
				<Stack
					alignItems="stretch"
					gap={4}
				>
					<Typography variant="body">
						Chaque indicateur est classé parmi les communes disposant de la même année
						de données, puis pondéré selon le profil. Le score final est la position de
						la commune parmi toutes les communes notées pour ce profil, légèrement
						relevée : une commune médiane obtient environ 86 sur 100 et la meilleure
						100. Un score inférieur à 50 est rare.
					</Typography>
					<Typography variant="body">
						Sur la fiche, une étiquette situe chaque score dans le classement. Elle
						décrit la position parmi les communes couvertes, pas une note absolue.
					</Typography>
					<Stack
						alignItems="center"
						flexWrap="wrap"
						gap={3}
						orientation="horizontal"
					>
						{SCORE_BANDS.map(({ label, minimum, variant }) => {
							return (
								<Stack
									key={label}
									alignItems="center"
									gap={2}
									orientation="horizontal"
								>
									<Badge variant={variant}>{label}</Badge>
									<Typography variant="caption">
										{minimum === 0 ? "en dessous" : `à partir de ${minimum}`}
									</Typography>
								</Stack>
							);
						})}
					</Stack>
				</Stack>
			</Section>
			{SCORE_PROFILES.map(({ id, title, description, criteria, icon }) => {
				return (
					<Section
						id={id}
						key={id}
						title={title}
						description={description}
						icon={icon}
					>
						<Stack
							alignItems="stretch"
							gap={4}
						>
							{criteria.slice(0, VISIBLE_CRITERIA_COUNT).map(([label, weight]) => {
								return (
									<Progress
										key={label}
										label={label}
										value={weight}
									/>
								);
							})}
							{criteria.length > VISIBLE_CRITERIA_COUNT && (
								<Box
									as="details"
									color="foregroundSecondary"
								>
									<Box
										as="summary"
										cursor="pointer"
										marginBottom={4}
									>
										{`Voir les ${criteria.length - VISIBLE_CRITERIA_COUNT} autres critères`}
									</Box>
									<Stack
										alignItems="stretch"
										gap={4}
									>
										{criteria
											.slice(VISIBLE_CRITERIA_COUNT)
											.map(([label, weight]) => {
												return (
													<Progress
														key={label}
														label={label}
														value={weight}
													/>
												);
											})}
									</Stack>
								</Box>
							)}
						</Stack>
					</Section>
				);
			})}
			<Section
				id="donnees"
				title="Données et comparaisons"
				description="Comment les indicateurs sont comparés, et ce qui se passe quand une donnée manque."
				icon="grid"
			>
				<Stack
					alignItems="stretch"
					gap={4}
				>
					<Typography variant="body">
						Un taux fiscal, un prix, un loyer, un taux de cambriolage, de chômage, de
						pauvreté ou de vacance plus faible améliore le score, comme une exposition
						plus faible aux aléas. Un rendement plus élevé, une meilleure couverture en
						fibre, davantage d&apos;équipements par habitant, une population en hausse
						et un niveau de vie plus élevé l&apos;améliorent aussi.
					</Typography>
					<Typography variant="body">
						Pour rester équitable entre villages et grandes villes, les équipements,
						rapportés à 10 000 habitants, ne sont comparés qu&apos;aux communes de
						taille similaire (moins de 500, 500 à 2 000, 2 000 à 10 000, 10 000 à 50 000
						et plus de 50 000 habitants). Les autres indicateurs sont comparés à
						l&apos;ensemble des communes couvertes. Paris, Lyon et Marseille regroupent
						leurs arrondissements.
					</Typography>
					<Typography variant="body">
						Quelques informations s&apos;affichent sans entrer dans les scores : la
						qualité de l&apos;air, dont la couverture est inégale, les chiffres de
						consommation d&apos;espaces et les résultats de l&apos;élection
						présidentielle. Le climat vient de la station météo la plus proche et
						n&apos;est pris en compte que si elle se trouve à 25 km ou moins ; la
						performance énergétique, seulement à partir de 30 diagnostics.
					</Typography>
					<Typography variant="body">
						Quand un indicateur manque (par exemple les cambriolages, non publiés pour
						les petites communes) ou compte moins de dix communes comparables, il est
						écarté et les autres pondérations sont ramenées à 100. Un score n&apos;est
						affiché que si les indicateurs disponibles représentent au moins 60 % de la
						pondération de son profil ; la fiche de la commune indique alors la part
						utilisée.
					</Typography>
					<Typography variant="body">
						Les loyers viennent de la{" "}
						<Link
							href={DATA_SOURCES.rents}
							isExternal
						>
							Carte des loyers
						</Link>
						, données publiques du ministère de la Transition écologique et de
						l&apos;ANIL (modèle statistique par commune). Ce sont des loyers
						d&apos;annonce, souvent supérieurs aux loyers signés ; pour les communes peu
						couvertes, le loyer est estimé à partir des communes voisines. Les
						établissements scolaires sont comparés à partir de l&apos;annuaire consulté
						lors de la génération, sans année de référence affichée ; les autres
						indicateurs entre observations de même année.
					</Typography>
				</Stack>
			</Section>
			<Section
				id="limites"
				title="Limites"
				description="Des indices comparatifs, pas une évaluation officielle ni un conseil."
				icon="alertTriangle"
			>
				<Stack
					alignItems="stretch"
					gap={4}
				>
					<Typography variant="body">
						Les scores ne mesurent pas l&apos;efficacité réelle des dépenses publiques :
						le taux fiscal est un indicateur imparfait du coût et dépend de la valeur
						locative du bien. Les nombres d&apos;équipements ne mesurent ni leur
						accessibilité, ni leur capacité, ni leur qualité ; les communes voisines ne
						sont pas prises en compte. Les infractions enregistrées dépendent aussi des
						signalements.
					</Typography>
					<Typography variant="body">
						Les scores ne prédisent pas le risque d&apos;une parcelle, ne garantissent
						aucun rendement et ne remplacent pas une visite ou une étude locale.
					</Typography>
					<Link href={`${baseUrl}villes/`}>Parcourir les communes</Link>
				</Stack>
			</Section>
		</Stack>
	);
};
