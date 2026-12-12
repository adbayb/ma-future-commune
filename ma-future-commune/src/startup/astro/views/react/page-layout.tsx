import {
	Box,
	Callout,
	DesignSystemProvider,
	Link,
	Page,
	Stack,
	Typography,
} from "@adbayb/design-system";
import type { ReactNode } from "react";
import { toHref } from "./format";

const REPOSITORY_URL = "https://github.com/adbayb/ma-future-commune";

type PageLayoutProps = {
	children: ReactNode;
	baseUrl: string;
	isDemoData: boolean;
	snapshotExportedAt?: string | undefined;
};

export const PageLayout = ({
	children,
	baseUrl,
	isDemoData,
	snapshotExportedAt,
}: PageLayoutProps) => {
	return (
		<DesignSystemProvider language="fr">
			<Page>
				<Stack
					alignItems="stretch"
					gap={12}
				>
					<Box
						as="header"
						alignItems="center"
						display="flex"
						flexWrap="wrap"
						gap={4}
						justifyContent="space-between"
					>
						<Box
							alignItems="center"
							display="flex"
							gap={2}
						>
							<img
								alt=""
								height="24"
								src={toHref(baseUrl, "favicon.svg")}
								style={{ height: 24, width: 24 }}
								width="24"
							/>
							<Link
								hasTrailingIcon={false}
								href={toHref(baseUrl)}
							>
								Ma future commune
							</Link>
						</Box>
						<Link
							hasTrailingIcon={false}
							href={toHref(baseUrl, "villes/")}
							icon="list"
						>
							Toutes les communes
						</Link>
					</Box>
					{isDemoData && (
						<Callout
							title="Données de démonstration"
							variant="warning"
						>
							Ce site a été généré hors ligne et n’affiche pas les chiffres officiels.
						</Callout>
					)}
					{/* `Page` is already the `main` landmark. */}
					<Box>{children}</Box>
					<Box
						as="footer"
						borderColor="borderPrimary"
						borderTopStyle="solid"
						borderTopWidth={1}
						paddingTop={8}
					>
						<Stack
							alignItems="stretch"
							gap={2}
						>
							<Box
								as="h2"
								color="foregroundPrimary"
								fontSize="sm"
								fontWeight="bold"
							>
								À propos des données
							</Box>
							<Typography variant="caption">
								Données publiques issues de l’INSEE, de la DGFiP, du Cerema, de
								Géorisques et du ministère de l’Éducation nationale, sous Licence
								Ouverte Etalab 2.0.
							</Typography>
							<Typography variant="caption">
								Les montants affichés sont indicatifs et ne remplacent pas un avis
								d’imposition ni une étude de sol.
							</Typography>
							<Typography variant="caption">
								Les visites sont comptées de façon anonyme (Cloudflare Web
								Analytics), sans cookie ni donnée personnelle.
							</Typography>
							{snapshotExportedAt !== undefined && (
								<Typography variant="caption">
									{`Données exportées le ${new Intl.DateTimeFormat("fr-FR", {
										dateStyle: "long",
										timeZone: "UTC",
									}).format(
										new Date(snapshotExportedAt),
									)}. Les années de référence varient selon les sources.`}
								</Typography>
							)}
							<Box
								as="p"
								color="foregroundSecondary"
								fontSize="sm"
							>
								Ce projet est ouvert aux contributions :{" "}
								<Link
									href={REPOSITORY_URL}
									isExternal
								>
									proposez une amélioration sur GitHub
								</Link>
							</Box>
						</Stack>
					</Box>
				</Stack>
			</Page>
		</DesignSystemProvider>
	);
};
