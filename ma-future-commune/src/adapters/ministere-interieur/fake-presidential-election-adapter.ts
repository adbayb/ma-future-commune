import { PresidentialElection } from "../../hexagon";
import type { PresidentialElectionPort } from "../../hexagon";
import { FakeCityDataLookupAdapter } from "../city-data-lookup/fake-city-data-lookup-adapter";

/*
 * Final results of the 2022 presidential election (Ministère de l'Intérieur). Round 1 only lists
 * the four leading candidates of each commune.
 */
const SAMPLE: Readonly<Record<string, PresidentialElection>> = {
	"2A004": new PresidentialElection({
		rounds: [
			{
				blankOrNullShare: 2.7,
				candidates: [
					{ name: "Marine LE PEN", share: 30.6, votes: 6719 },
					{ name: "Emmanuel MACRON", share: 19, votes: 4174 },
					{ name: "Jean-Luc MÉLENCHON", share: 14.9, votes: 3284 },
					{ name: "Éric ZEMMOUR", share: 13.6, votes: 2979 },
				],
				round: 1,
				turnout: 61.7,
			},
			{
				blankOrNullShare: 7.8,
				candidates: [
					{ name: "Marine LE PEN", share: 58.8, votes: 11_820 },
					{ name: "Emmanuel MACRON", share: 41.2, votes: 8280 },
				],
				round: 2,
				turnout: 59.5,
			},
		],
		year: 2022,
	}),
	"01001": new PresidentialElection({
		rounds: [
			{
				blankOrNullShare: 3.2,
				candidates: [
					{ name: "Emmanuel MACRON", share: 28.8, votes: 150 },
					{ name: "Marine LE PEN", share: 28.7, votes: 149 },
					{ name: "Jean-Luc MÉLENCHON", share: 12.7, votes: 66 },
					{ name: "Éric ZEMMOUR", share: 8.3, votes: 43 },
				],
				round: 1,
				turnout: 83.3,
			},
			{
				blankOrNullShare: 9.5,
				candidates: [
					{ name: "Emmanuel MACRON", share: 52.7, votes: 237 },
					{ name: "Marine LE PEN", share: 47.3, votes: 213 },
				],
				round: 2,
				turnout: 77.3,
			},
		],
		year: 2022,
	}),
	"02001": new PresidentialElection({
		rounds: [
			{
				blankOrNullShare: 1.8,
				candidates: [
					{ name: "Marine LE PEN", share: 52, votes: 145 },
					{ name: "Emmanuel MACRON", share: 13.6, votes: 38 },
					{ name: "Jean-Luc MÉLENCHON", share: 10, votes: 28 },
					{ name: "Éric ZEMMOUR", share: 9.3, votes: 26 },
				],
				round: 1,
				turnout: 73.2,
			},
			{
				blankOrNullShare: 5.3,
				candidates: [
					{ name: "Marine LE PEN", share: 71.2, votes: 203 },
					{ name: "Emmanuel MACRON", share: 28.8, votes: 82 },
				],
				round: 2,
				turnout: 77.6,
			},
		],
		year: 2022,
	}),
	"13055": new PresidentialElection({
		rounds: [
			{
				blankOrNullShare: 1.6,
				candidates: [
					{ name: "Jean-Luc MÉLENCHON", share: 31.1, votes: 108_423 },
					{ name: "Emmanuel MACRON", share: 22.6, votes: 78_814 },
					{ name: "Marine LE PEN", share: 20.9, votes: 72_772 },
					{ name: "Éric ZEMMOUR", share: 11.1, votes: 38_672 },
				],
				round: 1,
				turnout: 68,
			},
			{
				blankOrNullShare: 6.9,
				candidates: [
					{ name: "Emmanuel MACRON", share: 59.8, votes: 187_428 },
					{ name: "Marine LE PEN", share: 40.2, votes: 125_800 },
				],
				round: 2,
				turnout: 64.7,
			},
		],
		year: 2022,
	}),
	"21010": new PresidentialElection({
		rounds: [
			{
				blankOrNullShare: 0,
				candidates: [
					{ name: "Emmanuel MACRON", share: 24, votes: 23 },
					{ name: "Jean-Luc MÉLENCHON", share: 24, votes: 23 },
					{ name: "Marine LE PEN", share: 13.5, votes: 13 },
					{ name: "Éric ZEMMOUR", share: 13.5, votes: 13 },
				],
				round: 1,
				turnout: 82.8,
			},
			{
				blankOrNullShare: 5.6,
				candidates: [
					{ name: "Emmanuel MACRON", share: 61.2, votes: 52 },
					{ name: "Marine LE PEN", share: 38.8, votes: 33 },
				],
				round: 2,
				turnout: 77.6,
			},
		],
		year: 2022,
	}),
	"21011": new PresidentialElection({
		rounds: [
			{
				blankOrNullShare: 2.1,
				candidates: [
					{ name: "Emmanuel MACRON", share: 43.5, votes: 20 },
					{ name: "Marine LE PEN", share: 26.1, votes: 12 },
					{ name: "Valérie PÉCRESSE", share: 10.9, votes: 5 },
					{ name: "Jean-Luc MÉLENCHON", share: 6.5, votes: 3 },
				],
				round: 1,
				turnout: 79.7,
			},
			{
				blankOrNullShare: 4.3,
				candidates: [
					{ name: "Emmanuel MACRON", share: 64.4, votes: 29 },
					{ name: "Marine LE PEN", share: 35.6, votes: 16 },
				],
				round: 2,
				turnout: 79.7,
			},
		],
		year: 2022,
	}),
	"44109": new PresidentialElection({
		rounds: [
			{
				blankOrNullShare: 1.6,
				candidates: [
					{ name: "Jean-Luc MÉLENCHON", share: 33.1, votes: 48_478 },
					{ name: "Emmanuel MACRON", share: 29.6, votes: 43_386 },
					{ name: "Yannick JADOT", share: 10, votes: 14_617 },
					{ name: "Marine LE PEN", share: 8.1, votes: 11_900 },
				],
				round: 1,
				turnout: 75.5,
			},
			{
				blankOrNullShare: 8.5,
				candidates: [
					{ name: "Emmanuel MACRON", share: 81.1, votes: 103_996 },
					{ name: "Marine LE PEN", share: 18.9, votes: 24_163 },
				],
				round: 2,
				turnout: 71.1,
			},
		],
		year: 2022,
	}),
	"69123": new PresidentialElection({
		rounds: [
			{
				blankOrNullShare: 1.5,
				candidates: [
					{ name: "Emmanuel MACRON", share: 31.8, votes: 75_199 },
					{ name: "Jean-Luc MÉLENCHON", share: 31.1, votes: 73_367 },
					{ name: "Marine LE PEN", share: 9, votes: 21_248 },
					{ name: "Yannick JADOT", share: 7.7, votes: 18_107 },
				],
				round: 1,
				turnout: 82,
			},
			{
				blankOrNullShare: 7.1,
				candidates: [
					{ name: "Emmanuel MACRON", share: 79.8, votes: 164_535 },
					{ name: "Marine LE PEN", share: 20.2, votes: 41_643 },
				],
				round: 2,
				turnout: 75.8,
			},
		],
		year: 2022,
	}),
	"74010": new PresidentialElection({
		rounds: [
			{
				blankOrNullShare: 1.9,
				candidates: [
					{ name: "Emmanuel MACRON", share: 33.4, votes: 21_231 },
					{ name: "Jean-Luc MÉLENCHON", share: 21.2, votes: 13_501 },
					{ name: "Marine LE PEN", share: 15, votes: 9554 },
					{ name: "Yannick JADOT", share: 8.5, votes: 5387 },
				],
				round: 1,
				turnout: 76.4,
			},
			{
				blankOrNullShare: 7.8,
				candidates: [
					{ name: "Emmanuel MACRON", share: 70.3, votes: 40_179 },
					{ name: "Marine LE PEN", share: 29.7, votes: 16_942 },
				],
				round: 2,
				turnout: 72.9,
			},
		],
		year: 2022,
	}),
	"75056": new PresidentialElection({
		rounds: [
			{
				blankOrNullShare: 1.5,
				candidates: [
					{ name: "Emmanuel MACRON", share: 35.3, votes: 372_820 },
					{ name: "Jean-Luc MÉLENCHON", share: 30.1, votes: 317_372 },
					{ name: "Éric ZEMMOUR", share: 8.2, votes: 86_088 },
					{ name: "Yannick JADOT", share: 7.6, votes: 80_268 },
				],
				round: 1,
				turnout: 78.3,
			},
			{
				blankOrNullShare: 6.4,
				candidates: [
					{ name: "Emmanuel MACRON", share: 85.1, votes: 808_107 },
					{ name: "Marine LE PEN", share: 14.9, votes: 141_405 },
				],
				round: 2,
				turnout: 74.1,
			},
		],
		year: 2022,
	}),
	"78490": new PresidentialElection({
		rounds: [
			{
				blankOrNullShare: 1.9,
				candidates: [
					{ name: "Emmanuel MACRON", share: 30.9, votes: 4540 },
					{ name: "Jean-Luc MÉLENCHON", share: 29.8, votes: 4374 },
					{ name: "Marine LE PEN", share: 13.8, votes: 2031 },
					{ name: "Valérie PÉCRESSE", share: 6.5, votes: 957 },
				],
				round: 1,
				turnout: 76.2,
			},
			{
				blankOrNullShare: 7.9,
				candidates: [
					{ name: "Emmanuel MACRON", share: 71.9, votes: 9190 },
					{ name: "Marine LE PEN", share: 28.1, votes: 3596 },
				],
				round: 2,
				turnout: 70.6,
			},
		],
		year: 2022,
	}),
	// Demo value (plausible, not published).
	"78646": new PresidentialElection({
		rounds: [
			{
				blankOrNullShare: 1.2,
				candidates: [
					{ name: "Emmanuel MACRON", share: 41.5, votes: 21_300 },
					{ name: "Jean-Luc MÉLENCHON", share: 14.2, votes: 7290 },
					{ name: "Marine LE PEN", share: 8.7, votes: 4470 },
					{ name: "Valérie PÉCRESSE", share: 8.1, votes: 4160 },
				],
				round: 1,
				turnout: 78.4,
			},
			{
				blankOrNullShare: 5.1,
				candidates: [
					{ name: "Emmanuel MACRON", share: 79.6, votes: 38_900 },
					{ name: "Marine LE PEN", share: 20.4, votes: 9970 },
				],
				round: 2,
				turnout: 74.2,
			},
		],
		year: 2022,
	}),
	"97411": new PresidentialElection({
		rounds: [
			{
				blankOrNullShare: 3.6,
				candidates: [
					{ name: "Jean-Luc MÉLENCHON", share: 37.5, votes: 21_544 },
					{ name: "Marine LE PEN", share: 22.3, votes: 12_790 },
					{ name: "Emmanuel MACRON", share: 21.1, votes: 12_128 },
					{ name: "Éric ZEMMOUR", share: 4.7, votes: 2714 },
				],
				round: 1,
				turnout: 55.5,
			},
			{
				blankOrNullShare: 8.4,
				candidates: [
					{ name: "Marine LE PEN", share: 51.1, votes: 29_772 },
					{ name: "Emmanuel MACRON", share: 48.9, votes: 28_539 },
				],
				round: 2,
				turnout: 59.2,
			},
		],
		year: 2022,
	}),
	"97608": new PresidentialElection({
		rounds: [
			{
				blankOrNullShare: 6.7,
				candidates: [
					{ name: "Emmanuel MACRON", share: 31, votes: 819 },
					{ name: "Marine LE PEN", share: 29.5, votes: 781 },
					{ name: "Jean-Luc MÉLENCHON", share: 28.3, votes: 749 },
					{ name: "Valérie PÉCRESSE", share: 2.5, votes: 66 },
				],
				round: 1,
				turnout: 45.3,
			},
			{
				blankOrNullShare: 8.8,
				candidates: [
					{ name: "Emmanuel MACRON", share: 55.2, votes: 1489 },
					{ name: "Marine LE PEN", share: 44.8, votes: 1207 },
				],
				round: 2,
				turnout: 47.3,
			},
		],
		year: 2022,
	}),
};

/** Demo data of presidential election results, served in place of the real provider. */
export class FakePresidentialElectionAdapter
	extends FakeCityDataLookupAdapter<PresidentialElection>
	implements PresidentialElectionPort
{
	public constructor() {
		super(SAMPLE);
	}
}
