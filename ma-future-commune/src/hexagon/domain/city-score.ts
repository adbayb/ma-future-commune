export type CityBenchmark = {
	burglaryComparison:
		| undefined
		| {
				median: number;
				peerCount: number;
		  };
	score: number | undefined;
	/** Share of the total weight backed by available indicators, from 0 to 100. */
	scoreCoverage: number | undefined;
	taxComparison:
		| undefined
		| {
				median: number;
				peerCount: number;
		  };
};

export type ScoreInput = {
	burglary: Measurement | undefined;
	childcare: Measurement | undefined;
	code: string;
	dentists: Measurement | undefined;
	/** Natural disaster orders recorded for the commune. */
	disasters: Measurement | undefined;
	doctors: Measurement | undefined;
	/** Share of premises eligible to fibre. */
	fibre: Measurement | undefined;
	/** Physical hazard exposure (seismic zone and clay shrink-swell), from 0 (none) to 2. */
	hazards: Measurement | undefined;
	pharmacies: Measurement | undefined;
	population: number;
	schools: Measurement | undefined;
	stations: Measurement | undefined;
	supermarkets: Measurement | undefined;
	tax: Measurement | undefined;
	unemployment: Measurement | undefined;
};

type Measurement = {
	value: number;
	year: number;
};

type MetricKey = Exclude<keyof ScoreInput, "code" | "population">;

const MIN_PEERS = 10;
/** Minimum share of the total weight that must be backed by data for a score to be published. */
const MIN_COVERAGE = 60;
/**
 * Facilities per resident depend structurally on the size of the commune (a village rarely has a
 * station, a city always has doctors), so they are ranked among communes of the same size only.
 * Other indicators are ranked nationally.
 */
const SIZE_BANDS = [500, 2000, 10_000, 50_000] as const;
/**
 * Averaging many ranks squeezes composites toward the middle, so the published score is the
 * standing of the composite among all scored communes (0 to 1), raised to a power below 1. The
 * order is kept, the best commune scores 100, and a typical commune lands around 86 (the average is
 * about 82) instead of 50, so a score under 50 is rare (about 4% of communes).
 */
const SCORE_CURVE = 0.22;

/**
 * Weights follow seven dimensions of everyday life rather than a per-indicator guess: the three
 * concerns residents rank first (cost, safety, health) weigh 20 each, then work, family and
 * education, daily life and mobility, and environmental risks weigh 10 each. A dimension split
 * between several indicators shares its weight between them.
 */
const METRICS: readonly {
	key: MetricKey;
	lowerIsBetter: boolean;
	rankedBySize: boolean;
	weight: number;
}[] = [
	{ key: "tax", lowerIsBetter: true, rankedBySize: false, weight: 20 },
	{ key: "burglary", lowerIsBetter: true, rankedBySize: false, weight: 20 },
	{ key: "unemployment", lowerIsBetter: true, rankedBySize: false, weight: 10 },
	{ key: "fibre", lowerIsBetter: false, rankedBySize: false, weight: 3 },
	{ key: "hazards", lowerIsBetter: true, rankedBySize: false, weight: 6 },
	{ key: "disasters", lowerIsBetter: true, rankedBySize: false, weight: 4 },
	{ key: "doctors", lowerIsBetter: false, rankedBySize: true, weight: 8 },
	{ key: "pharmacies", lowerIsBetter: false, rankedBySize: true, weight: 6 },
	{ key: "dentists", lowerIsBetter: false, rankedBySize: true, weight: 6 },
	{ key: "childcare", lowerIsBetter: false, rankedBySize: true, weight: 5 },
	{ key: "schools", lowerIsBetter: false, rankedBySize: true, weight: 5 },
	{ key: "stations", lowerIsBetter: false, rankedBySize: true, weight: 4 },
	{ key: "supermarkets", lowerIsBetter: false, rankedBySize: true, weight: 3 },
];

const TOTAL_WEIGHT = METRICS.reduce((total, { weight }) => {
	return total + weight;
}, 0);

/**
 * Rank each indicator among comparable observations (same year, same size band for facilities)
 * within the site's covered communes. Missing indicators are left out and the remaining weights are
 * rescaled, so a commune is not penalized for data that does not exist; the score is withheld when
 * the available indicators carry less than the minimum share of the total weight.
 *
 * @param inputs - Per-city rates, already normalized per resident where appropriate.
 * @returns Scores and comparisons indexed by commune.
 */
export const benchmarkCities = (
	inputs: readonly ScoreInput[],
): ReadonlyMap<string, CityBenchmark> => {
	const groups = getPeerGroups(inputs);

	const evaluations = inputs.map((input) => {
		let total = 0;
		let availableWeight = 0;
		let burglaryComparison: CityBenchmark["burglaryComparison"];
		let taxComparison: CityBenchmark["taxComparison"];

		for (const { key, lowerIsBetter, rankedBySize, weight } of METRICS) {
			const measurement = input[key];

			const peers =
				measurement === undefined || Number.isNaN(measurement.year)
					? undefined
					: groups.get(key)?.get(getGroupKey(input, measurement, rankedBySize));

			if (
				measurement === undefined ||
				!Number.isFinite(measurement.value) ||
				peers === undefined ||
				peers.length < MIN_PEERS
			) {
				continue;
			}

			if (key === "burglary" || key === "tax") {
				const middle = Math.floor(peers.length / 2);
				const upper = peers[middle];
				const lower = peers[peers.length % 2 === 0 ? middle - 1 : middle];

				if (lower !== undefined && upper !== undefined) {
					const comparison = {
						median: (lower + upper) / 2,
						peerCount: peers.length,
					};

					if (key === "burglary") {
						burglaryComparison = comparison;
					} else {
						taxComparison = comparison;
					}
				}
			}

			const below = getInsertionIndex(peers, measurement.value, false);
			const equal = getInsertionIndex(peers, measurement.value, true) - below;
			const rank = (below + equal / 2) / peers.length;

			total += weight * (lowerIsBetter ? 1 - rank : rank);
			availableWeight += weight;
		}

		const scoreCoverage = Math.round((availableWeight * 100) / TOTAL_WEIGHT);

		return {
			burglaryComparison,
			code: input.code,
			composite: scoreCoverage < MIN_COVERAGE ? undefined : total / availableWeight,
			scoreCoverage: availableWeight === 0 ? undefined : scoreCoverage,
			taxComparison,
		};
	});

	const composites = evaluations
		.map(({ composite }) => {
			return composite;
		})
		.filter((composite) => {
			return composite !== undefined;
		})
		.toSorted((left, right) => {
			return left - right;
		});

	return new Map(
		evaluations.map(({ code, composite, ...rest }) => {
			let score: number | undefined;

			if (composite !== undefined) {
				const below = getInsertionIndex(composites, composite, false);
				const equal = getInsertionIndex(composites, composite, true) - below;

				score = Math.round(100 * ((below + equal / 2) / composites.length) ** SCORE_CURVE);
			}

			return [code, { ...rest, score }];
		}),
	);
};

const getSizeBand = (population: number) => {
	const band = SIZE_BANDS.findIndex((limit) => {
		return population < limit;
	});

	return band === -1 ? SIZE_BANDS.length : band;
};

const getGroupKey = (input: ScoreInput, measurement: Measurement, rankedBySize: boolean) => {
	return rankedBySize
		? `${getSizeBand(input.population)}:${measurement.year}`
		: String(measurement.year);
};

const getPeerGroups = (inputs: readonly ScoreInput[]) => {
	const groups = new Map<MetricKey, Map<string, number[]>>();

	for (const { key, rankedBySize } of METRICS) {
		const byGroup = new Map<string, number[]>();

		for (const input of inputs) {
			const measurement = input[key];

			if (
				measurement !== undefined &&
				Number.isFinite(measurement.value) &&
				!Number.isNaN(measurement.year)
			) {
				const groupKey = getGroupKey(input, measurement, rankedBySize);
				const peers = byGroup.get(groupKey) ?? [];

				peers.push(measurement.value);
				byGroup.set(groupKey, peers);
			}
		}

		for (const peers of byGroup.values()) {
			peers.sort((left, right) => {
				return left - right;
			});
		}

		groups.set(key, byGroup);
	}

	return groups;
};

const getInsertionIndex = (sorted: readonly number[], target: number, afterEqual: boolean) => {
	let low = 0;
	let high = sorted.length;

	while (low < high) {
		const middle = Math.floor((low + high) / 2);
		const value = sorted[middle];

		if (value !== undefined && (value < target || (afterEqual && value === target))) {
			low = middle + 1;
		} else {
			high = middle;
		}
	}

	return low;
};
