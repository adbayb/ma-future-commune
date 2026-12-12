import type { Rents, RentsPort } from "../../hexagon";
import type { GetJson } from "../http";
import { lookupInBatches, toNumber, toText } from "../http";
import { fetchTabularRows } from "./tabular";

type RentMarket = NonNullable<Rents["apartments"]>;

/*
 * "Carte des loyers" 2025 (Ministère de la Transition écologique, ANIL): rents predicted per
 * commune from the Leboncoin and SeLoger listings. Each year is published as new resources.
 */
const YEAR = 2025;
const APARTMENT_RESOURCE_ID = "55b34088-0964-415f-9df7-d87dd98a09be";
const HOUSE_RESOURCE_ID = "129f764d-b613-44e4-952c-5ff50a8c9b73";
// Value of `TYPPRED` when the rent comes from the commune's own model rather than its area.
const COMMUNE_PREDICTION = "commune";

const range = (first: number, last: number) => {
	return Array.from({ length: last - first + 1 }, (_, index) => {
		return String(first + index);
	});
};

// Paris, Lyon and Marseille are published by arrondissement only.
const ARRONDISSEMENTS: Readonly<Record<string, readonly string[]>> = {
	"13055": range(13_201, 13_216),
	"69123": range(69_381, 69_389),
	"75056": range(75_101, 75_120),
};

/** Predicted asking rents per square meter, from the data.gouv.fr tabular API. */
export class DataGouvRentsAdapter implements RentsPort {
	private readonly getJson: GetJson;

	public constructor(getJson: GetJson) {
		this.getJson = getJson;
	}

	public async findByCityCodes(cityCodes: readonly string[]) {
		const { getJson } = this;

		return lookupInBatches({
			batchSize: 50,
			cityCodes,
			async fetchBatch(batch) {
				const rowCodes = batch.flatMap((cityCode) => {
					return ARRONDISSEMENTS[cityCode] ?? [cityCode];
				});

				const [apartments, houses] = await Promise.all([
					fetchMarkets(getJson, APARTMENT_RESOURCE_ID, rowCodes),
					fetchMarkets(getJson, HOUSE_RESOURCE_ID, rowCodes),
				]);

				return batch.flatMap((cityCode) => {
					const codes = ARRONDISSEMENTS[cityCode] ?? [cityCode];

					const rents: Rents = {
						apartments: mergeMarkets(codes, apartments),
						houses: mergeMarkets(codes, houses),
						year: YEAR,
					};

					return rents.apartments === undefined && rents.houses === undefined
						? []
						: [[cityCode, rents] as const];
				});
			},
			source: "Carte des loyers",
		});
	}
}

const fetchMarkets = async (getJson: GetJson, resourceId: string, cityCodes: readonly string[]) => {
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
};

/**
 * @param codes - Codes of the rows making up a commune (its arrondissements, or itself).
 * @param markets - Rents by row code.
 * @returns The rent of the commune, each row weighted by its number of listings.
 */
const mergeMarkets = (codes: readonly string[], markets: ReadonlyMap<string, RentMarket>) => {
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
};
