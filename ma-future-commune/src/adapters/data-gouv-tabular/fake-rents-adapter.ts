import { Rents } from "../../hexagon";
import type { RentsPort } from "../../hexagon";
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

type RentsWithoutHistory = Omit<ConstructorParameters<typeof Rents>[0], "history">;

const withRentHistory = (
	rents: Readonly<Record<string, RentsWithoutHistory>>,
): Readonly<Record<string, Rents>> => {
	return Object.fromEntries(
		Object.entries(rents).map(([code, current]) => {
			const history = [-3, -2, -1, 0].map((offset) => {
				const factor = 1.03 ** offset;

				return {
					apartments:
						current.apartments === undefined
							? undefined
							: Math.round(current.apartments.rentPerSquareMeter * factor * 10) / 10,
					houses:
						current.houses === undefined
							? undefined
							: Math.round(current.houses.rentPerSquareMeter * factor * 10) / 10,
					year: current.year + offset,
				};
			});

			return [code, new Rents({ ...current, history })];
		}),
	);
};

const SAMPLE = withRentHistory({
	...Object.fromEntries(
		DEMO_COMPARISON_CITIES.map((city, index) => {
			return [
				city.code,
				{
					apartments: {
						isEstimated: false,
						listingCount: 400 + index * 50,
						rentPerSquareMeter: 12 + index * 1.1,
					},
					houses: {
						isEstimated: false,
						listingCount: 80,
						rentPerSquareMeter: 10.5 + index * 0.9,
					},
					year: 2025,
				} satisfies RentsWithoutHistory,
			];
		}),
	),
	"44109": {
		apartments: { isEstimated: false, listingCount: 65_568, rentPerSquareMeter: 14.5 },
		houses: { isEstimated: false, listingCount: 1200, rentPerSquareMeter: 12.1 },
		year: 2025,
	},
	"56260": {
		apartments: { isEstimated: false, listingCount: 900, rentPerSquareMeter: 12.4 },
		houses: { isEstimated: true, listingCount: 0, rentPerSquareMeter: 10.2 },
		year: 2025,
	},
	"74010": {
		apartments: { isEstimated: false, listingCount: 4300, rentPerSquareMeter: 19.8 },
		houses: undefined,
		year: 2025,
	},
	"78646": {
		apartments: { isEstimated: false, listingCount: 2100, rentPerSquareMeter: 22.3 },
		houses: { isEstimated: true, listingCount: 3, rentPerSquareMeter: 19.5 },
		year: 2025,
	},
});

/** Demo data of rents, served in place of the real provider. */
export class FakeRentsAdapter extends FakeCityDataLookupAdapter<Rents> implements RentsPort {
	public constructor() {
		super(SAMPLE);
	}
}
