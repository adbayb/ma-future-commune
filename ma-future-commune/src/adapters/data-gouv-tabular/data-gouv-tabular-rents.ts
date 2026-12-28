import { Rents } from "../../hexagon";
import type { RentsPort } from "../../hexagon";
import type { GetJson } from "../http";
import { lookupInBatches, toNumber, toText } from "../http";
import { fetchTabularRows } from "./tabular";

type RentMarket = NonNullable<Rents["apartments"]>;

/*
 * "Carte des loyers" 2025 (Ministère de la Transition écologique, ANIL): asking rents predicted per
 * commune by a statistical model. Each year is published as new resources.
 */
const YEAR = 2025;
const APARTMENT_RESOURCE_ID = "55b34088-0964-415f-9df7-d87dd98a09be";
const HOUSE_RESOURCE_ID = "129f764d-b613-44e4-952c-5ff50a8c9b73";

// Earlier editions of the same map (same columns), for the evolution of the rents.
const PAST_EDITIONS = [
	{
		apartmentResourceId: "bc9d5d13-07cc-4d38-8254-88db065bd42b",
		houseResourceId: "dfb542cd-a808-41e2-9157-8d39b5c24edb",
		year: 2022,
	},
	{
		apartmentResourceId: "43618998-3b37-4a69-bb25-f321f1a93ed1",
		houseResourceId: "34434cef-2f85-43b9-a601-c625ee426cb7",
		year: 2023,
	},
	{
		apartmentResourceId: "64c6e452-783a-4d71-95e6-22b1cdf96d37",
		houseResourceId: "b3ec6ed0-1cb7-477e-bfd4-2aa370333994",
		year: 2024,
	},
] as const;

// Value of `TYPPRED` when the rent comes from the commune's own model rather than its area.
const COMMUNE_PREDICTION = "commune";

/** Predicted asking rents per square meter, from the data.gouv.fr tabular API. */
export class DataGouvTabularRentsAdapter implements RentsPort {
	// Paris, Lyon and Marseille are published by arrondissement only.
	private static readonly ARRONDISSEMENTS: Readonly<Record<string, readonly string[]>> = {
		"13055": DataGouvTabularRentsAdapter.range(13_201, 13_216),
		"69123": DataGouvTabularRentsAdapter.range(69_381, 69_389),
		"75056": DataGouvTabularRentsAdapter.range(75_101, 75_120),
	};

	private readonly getJson: GetJson;

	public constructor(getJson: GetJson) {
		this.getJson = getJson;
	}

	private static async fetchMarkets(
		getJson: GetJson,
		resourceId: string,
		cityCodes: readonly string[],
	) {
		const rows = await fetchTabularRows(getJson, resourceId, {
			INSEE_C__in: cityCodes.join(","),
			page_size: "50",
		});

		return new Map(
			rows.flatMap((row) => {
				const cityCode = toText(row.INSEE_C);
				const rentPerSquareMeter = toNumber(row.loypredm2);

				return cityCode === undefined ||
					rentPerSquareMeter === undefined ||
					rentPerSquareMeter <= 0
					? []
					: [
							[
								cityCode,
								{
									isEstimated: row.TYPPRED !== COMMUNE_PREDICTION,
									listingCount: toNumber(row.nbobs_com) ?? 0,
									rentPerSquareMeter,
								} satisfies RentMarket,
							] as const,
						];
			}),
		);
	}

	/**
	 * @param codes - Codes of the rows making up a commune (its arrondissements, or itself).
	 * @param markets - Rents by row code.
	 * @returns The rent of the commune, each row weighted by its number of listings.
	 */
	private static mergeMarkets(
		codes: readonly string[],
		markets: ReadonlyMap<string, RentMarket>,
	) {
		const parts = codes.flatMap((code) => {
			const market = markets.get(code);

			return market === undefined ? [] : [market];
		});

		const [first] = parts;

		if (first === undefined || parts.length === 1) {
			return first;
		}

		const listingCount = parts.reduce((total, part) => {
			return total + part.listingCount;
		}, 0);

		return {
			isEstimated: parts.some((part) => {
				return part.isEstimated;
			}),
			listingCount,
			rentPerSquareMeter:
				parts.reduce((total, part) => {
					return total + part.rentPerSquareMeter * Math.max(part.listingCount, 1);
				}, 0) /
				parts.reduce((total, part) => {
					return total + Math.max(part.listingCount, 1);
				}, 0),
		} satisfies RentMarket;
	}

	private static range(first: number, last: number) {
		return Array.from({ length: last - first + 1 }, (_, index) => {
			return String(first + index);
		});
	}

	public async findByCityCodes(cityCodes: readonly string[]) {
		const { getJson } = this;

		return lookupInBatches({
			batchSize: 50,
			cityCodes,
			async fetchBatch(batch) {
				const rowCodes = batch.flatMap((cityCode) => {
					return DataGouvTabularRentsAdapter.ARRONDISSEMENTS[cityCode] ?? [cityCode];
				});

				const [apartments, houses] = await Promise.all([
					DataGouvTabularRentsAdapter.fetchMarkets(
						getJson,
						APARTMENT_RESOURCE_ID,
						rowCodes,
					),
					DataGouvTabularRentsAdapter.fetchMarkets(getJson, HOUSE_RESOURCE_ID, rowCodes),
				]);

				const pastEditions = await Promise.all(
					PAST_EDITIONS.map(async (edition) => {
						const [pastApartments, pastHouses] = await Promise.all([
							DataGouvTabularRentsAdapter.fetchMarkets(
								getJson,
								edition.apartmentResourceId,
								rowCodes,
							),
							DataGouvTabularRentsAdapter.fetchMarkets(
								getJson,
								edition.houseResourceId,
								rowCodes,
							),
						]);

						return {
							apartments: pastApartments,
							houses: pastHouses,
							year: edition.year,
						};
					}),
				);

				return batch.flatMap((cityCode) => {
					const codes = DataGouvTabularRentsAdapter.ARRONDISSEMENTS[cityCode] ?? [
						cityCode,
					];

					const rents = new Rents({
						apartments: DataGouvTabularRentsAdapter.mergeMarkets(codes, apartments),
						history: [...pastEditions, { apartments, houses, year: YEAR }].map(
							(edition) => {
								return {
									apartments: DataGouvTabularRentsAdapter.mergeMarkets(
										codes,
										edition.apartments,
									)?.rentPerSquareMeter,
									houses: DataGouvTabularRentsAdapter.mergeMarkets(
										codes,
										edition.houses,
									)?.rentPerSquareMeter,
									year: edition.year,
								};
							},
						),
						houses: DataGouvTabularRentsAdapter.mergeMarkets(codes, houses),
						year: YEAR,
					});

					return rents.apartments === undefined && rents.houses === undefined
						? []
						: [[cityCode, rents] as const];
				});
			},
			source: "Carte des loyers",
		});
	}
}
