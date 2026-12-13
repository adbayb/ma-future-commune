export type CityBenchmark = {
	burglaryComparison:
		| undefined
		| {
				median: number;
				peerCount: number;
		  };
	/** One score per persona; each is withheld when too little of its weighting is backed by data. */
	scores: Record<
		Persona,
		{
			/** Share of the persona's total weight backed by available indicators, from 0 to 100. */
			coverage: number | undefined;
			score: number | undefined;
		}
	>;
	taxComparison:
		| undefined
		| {
				median: number;
				peerCount: number;
		  };
};

export type ScoreInput = {
	/** Aircraft noise exposure level, from 0 (none known) to 3 (zone A of a noise exposure plan). */
	aircraftNoise: Measurement | undefined;
	burglary: Measurement | undefined;
	/** Share of employed residents commuting by car, in percent. */
	carShare: Measurement | undefined;
	childcare: Measurement | undefined;
	code: string;
	/** Years of gross savings needed to repay the municipal debt. */
	debtYears: Measurement | undefined;
	dentists: Measurement | undefined;
	/** Natural disaster orders recorded for the commune. */
	disasters: Measurement | undefined;
	doctors: Measurement | undefined;
	/** Share of premises eligible to fibre. */
	fibre: Measurement | undefined;
	/** Share of natural areas and water in the territory, in percent. */
	greenShare: Measurement | undefined;
	/** Yearly asking rent over the median sale price, in percent. */
	grossYield: Measurement | undefined;
	/** Physical hazard exposure (seismic zone and clay shrink-swell), from 0 (none) to 2. */
	hazards: Measurement | undefined;
	/** Days per year at 30 °C or more. */
	hotDays: Measurement | undefined;
	/** Median living standard per consumption unit, in euros per year. */
	income: Measurement | undefined;
	/** Accessibility to general practitioners (APL), in consultations per year and inhabitant. */
	medicalAccess: Measurement | undefined;
	/** Dwellings authorised per year per 1,000 existing dwellings. */
	newHomes: Measurement | undefined;
	pharmacies: Measurement | undefined;
	population: number;
	/** Annual population change rate, in percent. */
	populationTrend: Measurement | undefined;
	/** Share of people below the poverty line, in percent. */
	poverty: Measurement | undefined;
	/** Median sale price per square meter, in euros. */
	price: Measurement | undefined;
	/** Asking rent per square meter and month, in euros. */
	rent: Measurement | undefined;
	schools: Measurement | undefined;
	/** Share of social rental homes among main residences, in percent. */
	socialHousing: Measurement | undefined;
	stations: Measurement | undefined;
	/** Sunshine hours per year. */
	sunshine: Measurement | undefined;
	supermarkets: Measurement | undefined;
	tax: Measurement | undefined;
	/** Housing market tension, from 0 (zone C) to 4 (zone A bis). */
	tension: Measurement | undefined;
	/** Share of energy-performance diagnostics in class F or G, in percent. */
	thermalSieve: Measurement | undefined;
	unemployment: Measurement | undefined;
	/** Share of vacant dwellings, in percent. */
	vacancy: Measurement | undefined;
};

type Measurement = {
	value: number;
	year: number;
};

type MetricKey = Exclude<keyof ScoreInput, "code" | "population">;

type Persona = "buyer" | "investor" | "tenant";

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
 * about 82) instead of 50, so a score under 50 is rare (about 4% of communes). Each persona is
 * rescaled on its own.
 */
const SCORE_CURVE = 0.22;

const METRICS: readonly {
	key: MetricKey;
	lowerIsBetter: boolean;
	rankedBySize: boolean;
}[] = [
	{ key: "tax", lowerIsBetter: true, rankedBySize: false },
	{ key: "price", lowerIsBetter: true, rankedBySize: false },
	{ key: "rent", lowerIsBetter: true, rankedBySize: false },
	{ key: "grossYield", lowerIsBetter: false, rankedBySize: false },
	{ key: "burglary", lowerIsBetter: true, rankedBySize: false },
	{ key: "unemployment", lowerIsBetter: true, rankedBySize: false },
	{ key: "fibre", lowerIsBetter: false, rankedBySize: false },
	{ key: "hazards", lowerIsBetter: true, rankedBySize: false },
	{ key: "disasters", lowerIsBetter: true, rankedBySize: false },
	{ key: "income", lowerIsBetter: false, rankedBySize: false },
	{ key: "poverty", lowerIsBetter: true, rankedBySize: false },
	{ key: "populationTrend", lowerIsBetter: false, rankedBySize: false },
	{ key: "socialHousing", lowerIsBetter: false, rankedBySize: false },
	{ key: "tension", lowerIsBetter: false, rankedBySize: false },
	{ key: "vacancy", lowerIsBetter: true, rankedBySize: false },
	{ key: "aircraftNoise", lowerIsBetter: true, rankedBySize: false },
	{ key: "debtYears", lowerIsBetter: true, rankedBySize: false },
	{ key: "thermalSieve", lowerIsBetter: true, rankedBySize: false },
	{ key: "medicalAccess", lowerIsBetter: false, rankedBySize: false },
	{ key: "newHomes", lowerIsBetter: false, rankedBySize: false },
	{ key: "carShare", lowerIsBetter: true, rankedBySize: true },
	{ key: "greenShare", lowerIsBetter: false, rankedBySize: false },
	{ key: "hotDays", lowerIsBetter: true, rankedBySize: false },
	{ key: "sunshine", lowerIsBetter: false, rankedBySize: false },
	{ key: "doctors", lowerIsBetter: false, rankedBySize: true },
	{ key: "pharmacies", lowerIsBetter: false, rankedBySize: true },
	{ key: "dentists", lowerIsBetter: false, rankedBySize: true },
	{ key: "childcare", lowerIsBetter: false, rankedBySize: true },
	{ key: "schools", lowerIsBetter: false, rankedBySize: true },
	{ key: "stations", lowerIsBetter: false, rankedBySize: true },
	{ key: "supermarkets", lowerIsBetter: false, rankedBySize: true },
];

/**
 * Each persona weighs the same indicators differently (weights total 100). A buyer cares about the
 * cost of owning (property tax, price, municipal debt, energy performance of the homes), safety,
 * health, family, risks and comfort (green space, sun, heat). A tenant does not pay property tax
 * but depends on rent, work, transport, commuting by car, daily shops, social housing, housing
 * supply and energy-hungry homes. An investor looks at the gross yield first, then at demand
 * (market tension, population trend, vacancy) and tenant solvency (income, poverty, unemployment)
 * against the entry price and the tax, and weighs the renovation risk of thermal sieves (rental
 * ban) and the municipal debt (future taxes).
 */
const PERSONA_WEIGHTS: Record<Persona, Partial<Record<MetricKey, number>>> = {
	buyer: {
		aircraftNoise: 4,
		burglary: 11,
		carShare: 2,
		childcare: 4,
		debtYears: 6,
		dentists: 3,
		disasters: 3,
		doctors: 5,
		fibre: 3,
		greenShare: 2,
		hazards: 4,
		hotDays: 1,
		medicalAccess: 4,
		pharmacies: 4,
		price: 15,
		schools: 4,
		sunshine: 1,
		tax: 19,
		thermalSieve: 5,
	},
	investor: {
		aircraftNoise: 4,
		debtYears: 4,
		disasters: 2,
		grossYield: 17,
		hazards: 3,
		income: 5,
		populationTrend: 12,
		poverty: 4,
		price: 4,
		tax: 9,
		tension: 17,
		thermalSieve: 6,
		unemployment: 4,
		vacancy: 9,
	},
	tenant: {
		aircraftNoise: 3,
		burglary: 12,
		carShare: 3,
		childcare: 2,
		dentists: 2,
		doctors: 3,
		fibre: 4,
		hotDays: 2,
		medicalAccess: 3,
		newHomes: 3,
		pharmacies: 3,
		rent: 16,
		schools: 3,
		socialHousing: 8,
		stations: 7,
		supermarkets: 6,
		thermalSieve: 4,
		unemployment: 16,
	},
};

const PERSONAS = Object.keys(PERSONA_WEIGHTS) as Persona[];

const TOTAL_WEIGHT = Object.fromEntries(
	PERSONAS.map((persona) => {
		return [
			persona,
			Object.values(PERSONA_WEIGHTS[persona]).reduce((total, weight) => {
				return total + weight;
			}, 0),
		];
	}),
) as Record<Persona, number>;

/**
 * Rank each indicator among comparable observations (same year, same size band for facilities)
 * within the site's covered communes, then weigh the ranks once per persona. Missing indicators are
 * left out and the remaining weights are rescaled, so a commune is not penalized for data that does
 * not exist; a persona's score is withheld when the available indicators carry less than the
 * minimum share of its total weight.
 *
 * @param inputs - Per-city rates, already normalized per resident where appropriate.
 * @returns Scores and comparisons indexed by commune.
 */
export const benchmarkCities = (
	inputs: readonly ScoreInput[],
): ReadonlyMap<string, CityBenchmark> => {
	const groups = getPeerGroups(inputs);

	const evaluations = inputs.map((input) => {
		const goodness = new Map<MetricKey, number>();
		let burglaryComparison: CityBenchmark["burglaryComparison"];
		let taxComparison: CityBenchmark["taxComparison"];

		for (const { key, lowerIsBetter, rankedBySize } of METRICS) {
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

			goodness.set(key, lowerIsBetter ? 1 - rank : rank);
		}

		const personas = Object.fromEntries(
			PERSONAS.map((persona) => {
				let total = 0;
				let availableWeight = 0;

				for (const [key, weight] of Object.entries(PERSONA_WEIGHTS[persona])) {
					const value = goodness.get(key as MetricKey);

					if (value !== undefined) {
						total += weight * value;
						availableWeight += weight;
					}
				}

				const coverage = Math.round((availableWeight * 100) / TOTAL_WEIGHT[persona]);

				return [
					persona,
					{
						composite: coverage < MIN_COVERAGE ? undefined : total / availableWeight,
						coverage: availableWeight === 0 ? undefined : coverage,
					},
				];
			}),
		) as Record<Persona, { composite: number | undefined; coverage: number | undefined }>;

		return { burglaryComparison, code: input.code, personas, taxComparison };
	});

	const sortedComposites = Object.fromEntries(
		PERSONAS.map((persona) => {
			return [
				persona,
				evaluations
					.map(({ personas }) => {
						return personas[persona].composite;
					})
					.filter((composite) => {
						return composite !== undefined;
					})
					.toSorted((left, right) => {
						return left - right;
					}),
			];
		}),
	) as Record<Persona, number[]>;

	return new Map(
		evaluations.map(({ burglaryComparison, code, personas, taxComparison }) => {
			const scores = Object.fromEntries(
				PERSONAS.map((persona) => {
					const { composite, coverage } = personas[persona];
					const composites = sortedComposites[persona];
					let score: number | undefined;

					if (composite !== undefined) {
						const below = getInsertionIndex(composites, composite, false);
						const equal = getInsertionIndex(composites, composite, true) - below;

						score = Math.round(
							100 * ((below + equal / 2) / composites.length) ** SCORE_CURVE,
						);
					}

					return [persona, { coverage, score }];
				}),
			) as CityBenchmark["scores"];

			return [code, { burglaryComparison, scores, taxComparison }];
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
