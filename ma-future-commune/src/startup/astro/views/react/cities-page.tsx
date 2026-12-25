import { Box, Disclosure, Link, PageHeader, Stack, TextInput } from "@adbayb/design-system";
import type { ListCitiesPort } from "../../../../hexagon";
import { formatInteger, getCityHref, getDepartmentAnchor } from "./format";
import { PageLayout } from "./page-layout";

type CitiesPageProps = {
	baseUrl: string;
	cities: readonly CitySummaryOutput[];
	isDemoData: boolean;
	snapshotExportedAt?: string | undefined;
};

type CitySummaryOutput = Awaited<ReturnType<ListCitiesPort["listCities"]>>[number];

type TerritoryOutput = CitySummaryOutput["department"];

export const CITIES_FILTER_ID = "filtre-communes";
export const CITIES_STATUS_ID = "statut-communes";

export const CitiesPage = ({
	baseUrl,
	cities,
	isDemoData,
	snapshotExportedAt,
}: CitiesPageProps) => {
	const departments = groupByDepartment(cities);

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
				<PageHeader
					title="Toutes les communes"
					description={`${formatInteger(cities.length)} communes réparties dans ${formatInteger(departments.length)} départements. Choisissez un département ou filtrez par nom.`}
				/>
				<Stack
					alignItems="stretch"
					gap={4}
				>
					{/* Rendered up front so it never shifts the page; hidden without JavaScript, where it does nothing. */}
					<Box
						id="filtre-communes-conteneur"
						display="flex"
						flexDirection="column"
						gap={2}
					>
						<TextInput
							id={CITIES_FILTER_ID}
							accessibilityLabel="Filtrer les communes"
							autoComplete="off"
							icon="search"
							placeholder="Filtrer les communes par nom"
							type="search"
						/>
						<Box
							id={CITIES_STATUS_ID}
							aria-live="polite"
							color="foregroundSecondary"
							fontSize="sm"
							// Reserves the line so the result count does not push the content down.
							minHeight={24}
						/>
					</Box>
					<Box
						as="nav"
						id="departements"
						aria-label="Départements"
						display="flex"
						flexWrap="wrap"
						gap={4}
					>
						{departments.map(({ department }) => {
							return (
								<Link
									key={department.code}
									href={`#${getDepartmentAnchor(department.code)}`}
								>
									{`${department.code} ${department.name}`}
								</Link>
							);
						})}
					</Box>
				</Stack>
				<Box
					id="liste-communes"
					display="flex"
					flexDirection="column"
					gap={4}
				>
					{departments.map(({ department, departmentCities }) => {
						return (
							<Disclosure
								id={getDepartmentAnchor(department.code)}
								key={department.code}
								title={
									<>
										<Box
											as="span"
											fontFamily="display"
											fontSize="lg"
											fontWeight="bold"
										>
											{`${department.name} (${department.code})`}
										</Box>
										<Box
											as="span"
											color="foregroundSecondary"
											fontSize="sm"
										>
											{` · ${formatInteger(departmentCities.length)} ${departmentCities.length > 1 ? "communes" : "commune"}`}
										</Box>
									</>
								}
							>
								<Box
									as="ul"
									paddingVertical={3}
									unsafe_style={{ columnWidth: "14rem" }}
								>
									{departmentCities.map((city) => {
										return (
											<Box
												as="li"
												key={city.code}
												paddingVertical={1}
											>
												<Link href={getCityHref(baseUrl, city.slug)}>
													{city.name}
												</Link>
											</Box>
										);
									})}
								</Box>
							</Disclosure>
						);
					})}
				</Box>
			</Stack>
		</PageLayout>
	);
};

const groupByDepartment = (cities: readonly CitySummaryOutput[]) => {
	const groups = new Map<
		string,
		{ department: TerritoryOutput; departmentCities: CitySummaryOutput[] }
	>();

	for (const city of cities) {
		const group = groups.get(city.department.code) ?? {
			department: city.department,
			departmentCities: [],
		};

		group.departmentCities.push(city);
		groups.set(city.department.code, group);
	}

	return [...groups.values()].toSorted((left, right) => {
		return left.department.code.localeCompare(right.department.code, "fr", { numeric: true });
	});
};
