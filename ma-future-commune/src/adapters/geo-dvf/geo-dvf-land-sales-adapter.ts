import { gunzipSync, strFromU8 } from "fflate";
import type { LandSalesPort } from "../../hexagon";
import { LandSales } from "../../hexagon/domain/land-sales";
import { HttpError, iterateCsv, lookupInBatches, toNumber } from "../http";
import type { GetBytes, GetText } from "../http";

type LandSale = LandSales["sales"][number];

const DVF_URL = "https://files.data.gouv.fr/geo-dvf/latest/csv";
const BUILDING_LAND_CULTURE = "AB";
const BUILDING_LAND_SALE = "Vente terrain à bâtir";
const SALE = "Vente";

type GeoDvfLandSalesOptions = {
	getBytes: GetBytes;
	getText: GetText;
	/** Years of transfers to aggregate; years not published yet are skipped. */
	years: readonly number[];
};

/**
 * Demandes de valeurs foncières (DGFiP), geolocated by Etalab: one CSV per department and year. A
 * building-land sale transfers only land, either declared as such or entirely classified as
 * building land (`AB`) in the land registry.
 */
export class GeoDvfLandSalesAdapter implements LandSalesPort {
	private readonly getBytes: GetBytes;

	private readonly getText: GetText;

	private readonly years: readonly number[];

	public constructor(options: GeoDvfLandSalesOptions) {
		this.getText = options.getText;
		this.getBytes = options.getBytes;
		this.years = options.years;
	}

	private static groupRowsByCity(text: string, requested: ReadonlySet<string>) {
		const byCity = new Map<string, Record<string, string>[]>();
		let hasRows = false;

		for (const row of iterateCsv(text, ",")) {
			hasRows = true;

			if (
				!("code_commune" in row) ||
				!("id_mutation" in row) ||
				!("nature_mutation" in row)
			) {
				throw new Error("DVF: required CSV columns are missing");
			}

			const cityCode = row.code_commune;

			if (requested.has(cityCode)) {
				const rows = byCity.get(cityCode) ?? [];

				rows.push(row);
				byCity.set(cityCode, rows);
			}
		}

		if (!hasRows) {
			throw new Error("DVF: departmental CSV is empty");
		}

		return byCity;
	}

	private static isBuildingLandSale(transferRows: readonly Record<string, string>[]) {
		const hasBuilding = transferRows.some((row) => {
			return Boolean(row.type_local);
		});

		const nature = transferRows[0]?.nature_mutation;

		return (
			!hasBuilding &&
			(nature === BUILDING_LAND_SALE ||
				(nature === SALE &&
					transferRows.every((row) => {
						return row.code_nature_culture === BUILDING_LAND_CULTURE;
					})))
		);
	}

	/**
	 * One transfer (`id_mutation`) spans one row per parcel and land-use subdivision.
	 *
	 * @param rows - The rows of a commune file.
	 * @returns The building-land sales.
	 */
	private static toLandSales(rows: readonly Record<string, string>[]) {
		const rowsByTransfer = Map.groupBy(rows, (row) => {
			return row.id_mutation ?? "";
		});

		return [...rowsByTransfer.values()].flatMap((transferRows): LandSale[] => {
			const [firstRow] = transferRows;
			const price = toNumber(firstRow?.valeur_fonciere);

			if (
				firstRow === undefined ||
				price === undefined ||
				!GeoDvfLandSalesAdapter.isBuildingLandSale(transferRows)
			) {
				return [];
			}

			const areaByParcel = new Map<string, number>();

			for (const row of transferRows) {
				const parcel = row.id_parcelle ?? "";
				const area = toNumber(row.surface_terrain) ?? 0;

				areaByParcel.set(parcel, Math.max(area, areaByParcel.get(parcel) ?? 0));
			}

			const area = [...areaByParcel.values()].reduce((sum, value) => {
				return sum + value;
			}, 0);

			return area > 0 ? [{ area, price }] : [];
		});
	}

	public async findByCityCodes(cityCodes: readonly string[]) {
		const { getBytes, getText, years } = this;

		const published = await Promise.all(
			years.map(async (year) => {
				try {
					const text = await getText(`${DVF_URL}/${year}/departements/`);

					const departments = new Set(
						Array.from(
							text.matchAll(/href="[^"]*\/([0-9A-Z]{2,3})\.csv\.gz"/gu),
							(match) => {
								return match[1];
							},
						),
					);

					if (departments.size === 0) {
						throw new Error(`DVF: no departmental files listed for ${year}`);
					}

					return { departments, year };
				} catch (error) {
					if (error instanceof HttpError && error.status === 404) {
						return undefined;
					}

					throw error;
				}
			}),
		);

		const publishedYears = published.filter((year) => {
			return year !== undefined;
		});

		if (publishedYears.length === 0) {
			throw new Error("DVF: none of the requested years is published");
		}

		const citiesByDepartment = Map.groupBy(cityCodes, (cityCode) => {
			return cityCode.slice(0, cityCode.startsWith("97") ? 3 : 2);
		});

		const requested = new Set(cityCodes);

		const byDepartment = await lookupInBatches({
			batchSize: 1,
			cityCodes: [...citiesByDepartment.keys()],
			async fetchBatch([departmentCode = ""]) {
				const salesByCity = new Map<string, { sales: LandSale[]; years: number[] }>();

				for (const { departments, year } of publishedYears) {
					if (!departments.has(departmentCode)) {
						continue;
					}

					const bytes = await getBytes(
						`${DVF_URL}/${year}/departements/${departmentCode}.csv.gz`,
					);

					const rowsByCity = GeoDvfLandSalesAdapter.groupRowsByCity(
						strFromU8(gunzipSync(bytes)),
						requested,
					);

					for (const [cityCode, rows] of rowsByCity) {
						const current = salesByCity.get(cityCode) ?? { sales: [], years: [] };

						current.sales.push(...GeoDvfLandSalesAdapter.toLandSales(rows));
						current.years.push(year);
						salesByCity.set(cityCode, current);
					}
				}

				return Array.from(salesByCity, ([cityCode, { sales, years: availableYears }]) => {
					const landSales = new LandSales({
						fromYear: Math.min(...availableYears),
						sales,
						toYear: Math.max(...availableYears),
					});

					return [cityCode, landSales] as const;
				});
			},
			source: "DVF (terrains à bâtir)",
		});

		return byDepartment;
	}
}
