import { RealEstatePrices } from "../../hexagon";
import type { RealEstatePricesPort } from "../../hexagon";
import { FakeCityDataLookupAdapter } from "../city-data-lookup/fake-city-data-lookup-adapter";

const DEMO_COMPARISON_CITIES = [
	{
		code: "78646",
	},
	{
		code: "78498",
	},
	{
		code: "78517",
	},
	{
		code: "78586",
	},
	{
		code: "78551",
	},
	{
		code: "78423",
	},
	{
		code: "78361",
	},
] as const;

const withPriceHistory = (
	prices: Readonly<Record<string, Omit<RealEstatePrices, "history">>>,
): Readonly<Record<string, RealEstatePrices>> => {
	return Object.fromEntries(
		Object.entries(prices).map(([code, current]) => {
			// Demo data: a steady yearly growth backwards from the current medians.
			const history = [-3, -2, -1, 0].map((offset) => {
				const factor = 1.04 ** offset;

				return {
					apartments:
						current.apartments === undefined
							? undefined
							: Math.round(current.apartments.medianPricePerSquareMeter * factor),
					houses:
						current.houses === undefined
							? undefined
							: Math.round(current.houses.medianPricePerSquareMeter * factor),
					year: current.year + offset,
				};
			});

			return [code, new RealEstatePrices({ ...current, history })];
		}),
	);
};

const SAMPLE = withPriceHistory({
	...Object.fromEntries(
		DEMO_COMPARISON_CITIES.map((city, index) => {
			return [
				city.code,
				{
					apartments: {
						medianPricePerSquareMeter: 3000 + index * 450,
						salesCount: 300 + index * 40,
					},
					houses: {
						medianPricePerSquareMeter: 3500 + index * 500,
						salesCount: 100 + index * 10,
					},
					year: 2023,
				} satisfies Omit<RealEstatePrices, "history">,
			];
		}),
	),
	"44109": {
		apartments: { medianPricePerSquareMeter: 3600, salesCount: 4800 },
		houses: { medianPricePerSquareMeter: 4100, salesCount: 900 },
		year: 2023,
	},
	"56260": {
		apartments: { medianPricePerSquareMeter: 3500, salesCount: 700 },
		houses: { medianPricePerSquareMeter: 3700, salesCount: 350 },
		year: 2023,
	},
	"74010": {
		apartments: { medianPricePerSquareMeter: 5600, salesCount: 1700 },
		houses: { medianPricePerSquareMeter: 6400, salesCount: 250 },
		year: 2023,
	},
	"78646": {
		apartments: { medianPricePerSquareMeter: 7200, salesCount: 950 },
		houses: { medianPricePerSquareMeter: 8500, salesCount: 120 },
		year: 2023,
	},
});

/** Demo data of real estate prices, served in place of the real provider. */
export class FakeRealEstatePricesAdapter
	extends FakeCityDataLookupAdapter<RealEstatePrices>
	implements RealEstatePricesPort
{
	public constructor() {
		super(SAMPLE);
	}
}
