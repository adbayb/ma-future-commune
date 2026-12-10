import { Box, Link, PageHeader, Stack } from "@adbayb/design-system";
import { toHref } from "./format";
import { PageLayout } from "./page-layout";

type NotFoundPageProps = {
	baseUrl: string;
	isDemoData: boolean;
	snapshotExportedAt?: string | undefined;
};

export const NotFoundPage = ({ baseUrl, isDemoData, snapshotExportedAt }: NotFoundPageProps) => {
	return (
		<PageLayout
			baseUrl={baseUrl}
			isDemoData={isDemoData}
			snapshotExportedAt={snapshotExportedAt}
		>
			<Stack
				alignItems="stretch"
				gap={5}
			>
				<Box maxWidth="70ch">
					<PageHeader
						title="Page introuvable"
						description="Cette page n’existe pas ou la commune recherchée n’est pas disponible."
					/>
				</Box>
				<Link
					hasTrailingIcon
					href={toHref(baseUrl, "villes/")}
					icon="arrowRight"
				>
					Voir toutes les communes
				</Link>
			</Stack>
		</PageLayout>
	);
};
