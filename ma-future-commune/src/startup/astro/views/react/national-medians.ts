import type { GetCityProfilesPort } from "../../../../hexagon";

export type Comparison = {
	/** Short description of the gap, for example `+12 % · plus cher`. */
	readonly gap: string;
	readonly median: string;
	/** `favorable` and `unfavorable` follow the reading of the metric; `neutral` has no judgment. */
	readonly tone: "favorable" | "neutral" | "unfavorable";
};

export type NationalMedians = Readonly<Record<string, number | undefined>>;

type CityProfileOutput = Awaited<ReturnType<GetCityProfilesPort["getCityProfiles"]>>[number];

type Metric = {
	/**
	 * Unit of the value: `points` compares percentages in points, `relative` in percent of the
	 * median.
	 */
	readonly difference: "points" | "relative";
	readonly format: (value: number) => string;
	readonly read: (profile: CityProfileOutput) => number | undefined;
	readonly reading: Reading;
};

/**
 * How to read a value above the national median:
 *
 * - `good` / `bad`: a higher value is favorable / unfavorable;
 * - A pair of labels: the value is neither, so each side is described (for example `plus cher`).
 */
type Reading = "bad" | "good" | readonly [above: string, below: string];

const formatNumber = (value: number, digits = 0) => {
	return value.toLocaleString("fr-FR", { maximumFractionDigits: digits });
};

const percent = (value: number) => {
	return `${formatNumber(value, 1)} %`;
};

const euros = (value: number) => {
	return `${formatNumber(value)} €`;
};

const perThousand = (value: number) => {
	return `${formatNumber(value, 1)} / 1 000`;
};

const perTenThousand = (value: number) => {
	return `${formatNumber(value, 1)} / 10 000 hab.`;
};

const perResident = (value: number) => {
	return `${formatNumber(value)} € / hab.`;
};

const decimal = (value: number) => {
	return formatNumber(value, 1);
};

export const ratio = (count: number | undefined, population: number) => {
	return count === undefined || population <= 0 ? undefined : (count * 10_000) / population;
};

/**
 * Metrics compared with the national median, by identifier. A figure joins the comparison by naming
 * its identifier.
 */
export const METRICS = {
	"age.senior": {
		difference: "points",
		format: percent,
		read: (profile) => {
			return profile.age?.seniorShare;
		},
		reading: ["plus de seniors", "moins de seniors"],
	},
	"age.under20": {
		difference: "points",
		format: percent,
		read: (profile) => {
			return profile.age?.under20Share;
		},
		reading: ["plus de jeunes", "moins de jeunes"],
	},
	"age.youthIndex": {
		difference: "relative",
		format: decimal,
		read: (profile) => {
			return profile.age?.youthIndex;
		},
		reading: ["population plus jeune", "population plus âgée"],
	},
	"air.badDays": {
		difference: "points",
		format: percent,
		read: (profile) => {
			return profile.airQuality?.badDaysShare;
		},
		reading: "bad",
	},
	"air.goodDays": {
		difference: "points",
		format: percent,
		read: (profile) => {
			return profile.airQuality?.goodDaysShare;
		},
		reading: "good",
	},
	"broadband.fibre": {
		difference: "points",
		format: percent,
		read: (profile) => {
			return profile.broadband?.fibreCoverageShare;
		},
		reading: "good",
	},
	"building.permitsPerThousand": {
		difference: "relative",
		format: decimal,
		read: (profile) => {
			return profile.buildingPermits?.perThousandDwellings;
		},
		reading: ["construction plus dynamique", "construction moins dynamique"],
	},
	"climate.frostDays": {
		difference: "relative",
		format: decimal,
		read: (profile) => {
			return profile.climate?.frostDaysPerYear;
		},
		reading: ["plus de gel", "moins de gel"],
	},
	"climate.hotDays": {
		difference: "relative",
		format: decimal,
		read: (profile) => {
			return profile.climate?.hotDaysPerYear;
		},
		reading: "bad",
	},
	"climate.rainfall": {
		difference: "relative",
		format: (value) => {
			return `${formatNumber(value)} mm`;
		},
		read: (profile) => {
			return profile.climate?.annualRainfallMm;
		},
		reading: ["plus pluvieux", "moins pluvieux"],
	},
	"climate.sunshine": {
		difference: "relative",
		format: (value) => {
			return `${formatNumber(value)} h`;
		},
		read: (profile) => {
			return profile.climate?.sunshineHoursPerYear;
		},
		reading: "good",
	},
	"commuting.activeModes": {
		difference: "points",
		format: percent,
		read: (profile) => {
			return profile.commuting?.activeModesShare;
		},
		reading: ["davantage à pied ou à vélo", "moins à pied ou à vélo"],
	},
	"commuting.car": {
		difference: "points",
		format: percent,
		read: (profile) => {
			return profile.commuting?.carShare;
		},
		reading: ["plus dépendant de la voiture", "moins dépendant de la voiture"],
	},
	"commuting.localWork": {
		difference: "points",
		format: percent,
		read: (profile) => {
			return profile.commuting?.localWorkShare;
		},
		reading: ["davantage d'emplois sur place", "moins d'emplois sur place"],
	},
	"commuting.publicTransport": {
		difference: "points",
		format: percent,
		read: (profile) => {
			return profile.commuting?.publicTransportShare;
		},
		reading: ["davantage de transports en commun", "moins de transports en commun"],
	},
	"density": {
		difference: "relative",
		format: (value) => {
			return `${formatNumber(value)} hab./km²`;
		},
		read: (profile) => {
			return profile.density;
		},
		reading: ["plus dense", "moins dense"],
	},
	"disasters": {
		difference: "relative",
		format: decimal,
		read: (profile) => {
			return profile.naturalRisks?.naturalDisasterCount;
		},
		reading: "bad",
	},
	"education.higher": {
		difference: "points",
		format: percent,
		read: (profile) => {
			return profile.education?.higherEducationShare;
		},
		reading: ["plus de diplômés du supérieur", "moins de diplômés du supérieur"],
	},
	"education.noDiploma": {
		difference: "points",
		format: percent,
		read: (profile) => {
			return profile.education?.noDiplomaShare;
		},
		reading: ["davantage sans diplôme", "moins sans diplôme"],
	},
	"energy.efficient": {
		difference: "points",
		format: percent,
		read: (profile) => {
			const performance = profile.energyPerformance;

			return performance === undefined || performance.diagnosticCount === 0
				? undefined
				: ((performance.dwellingsByClass.A + performance.dwellingsByClass.B) * 100) /
						performance.diagnosticCount;
		},
		reading: "good",
	},
	"energy.thermalSieve": {
		difference: "points",
		format: percent,
		read: (profile) => {
			return profile.energyPerformance?.thermalSieveShare;
		},
		reading: "bad",
	},
	"finances.debt": {
		difference: "relative",
		format: perResident,
		read: (profile) => {
			return profile.municipalFinances?.debtPerResident;
		},
		reading: "bad",
	},
	"finances.investment": {
		difference: "relative",
		format: perResident,
		read: (profile) => {
			return profile.municipalFinances?.investmentPerResident;
		},
		reading: ["investit davantage", "investit moins"],
	},
	"finances.repaymentYears": {
		difference: "relative",
		format: (value) => {
			return `${formatNumber(value, 1)} ans`;
		},
		read: (profile) => {
			return profile.municipalFinances?.debtRepaymentYears;
		},
		reading: "bad",
	},
	"finances.savings": {
		difference: "relative",
		format: perResident,
		read: (profile) => {
			return profile.municipalFinances?.grossSavingsPerResident;
		},
		reading: "good",
	},
	"health.apl": {
		difference: "relative",
		format: decimal,
		read: (profile) => {
			return profile.medicalAccess?.apl;
		},
		reading: "good",
	},
	"health.aplUnder65": {
		difference: "relative",
		format: decimal,
		read: (profile) => {
			return profile.medicalAccess?.aplUnder65;
		},
		reading: "good",
	},
	"housing.houseShare": {
		difference: "points",
		format: percent,
		read: (profile) => {
			return profile.housing?.houseShare;
		},
		reading: ["davantage de maisons", "moins de maisons"],
	},
	"housing.ownerOccupied": {
		difference: "points",
		format: percent,
		read: (profile) => {
			return profile.housing?.ownerOccupiedShare;
		},
		reading: ["plus de propriétaires", "plus de locataires"],
	},
	"housing.secondaryResidence": {
		difference: "points",
		format: percent,
		read: (profile) => {
			return profile.housing?.secondaryResidenceShare;
		},
		reading: ["davantage de résidences secondaires", "moins de résidences secondaires"],
	},
	"housing.socialRental": {
		difference: "points",
		format: percent,
		read: (profile) => {
			return profile.housing?.socialRentalShare;
		},
		reading: ["davantage de logement social", "moins de logement social"],
	},
	"housing.vacancy": {
		difference: "points",
		format: percent,
		read: (profile) => {
			return profile.housing?.vacancyShare;
		},
		reading: ["marché moins tendu", "marché plus tendu"],
	},
	"income.median": {
		difference: "relative",
		format: euros,
		read: (profile) => {
			return profile.income?.medianLivingStandard;
		},
		reading: "good",
	},
	"income.poverty": {
		difference: "points",
		format: percent,
		read: (profile) => {
			return profile.income?.povertyRate;
		},
		reading: "bad",
	},
	"land.agricultural": {
		difference: "points",
		format: percent,
		read: (profile) => {
			return profile.landCover?.agriculturalShare;
		},
		reading: ["plus agricole", "moins agricole"],
	},
	"land.artificialised": {
		difference: "points",
		format: percent,
		read: (profile) => {
			return profile.landCover?.artificialisedShare;
		},
		reading: ["plus artificialisée", "moins artificialisée"],
	},
	"land.consumed": {
		difference: "points",
		format: percent,
		read: (profile) => {
			return profile.landCover?.consumedShare;
		},
		reading: "bad",
	},
	"land.natural": {
		difference: "points",
		format: percent,
		read: (profile) => {
			return profile.landCover === undefined
				? undefined
				: profile.landCover.naturalShare + profile.landCover.waterShare;
		},
		reading: "good",
	},
	"landPrice.median": {
		difference: "relative",
		format: (value) => {
			return `${euros(value)} / m²`;
		},
		read: (profile) => {
			return profile.landPrices?.medianPricePerSquareMeter;
		},
		reading: ["plus cher", "moins cher"],
	},
	"landPrice.plotArea": {
		difference: "relative",
		format: (value) => {
			return `${formatNumber(value)} m²`;
		},
		read: (profile) => {
			return profile.landPrices?.medianPlotArea;
		},
		reading: ["terrains plus grands", "terrains plus petits"],
	},
	"population": {
		difference: "relative",
		format: (value) => {
			return `${formatNumber(value)} hab.`;
		},
		read: (profile) => {
			return profile.population;
		},
		reading: ["plus peuplée", "moins peuplée"],
	},
	"population.trend": {
		difference: "points",
		format: percent,
		read: (profile) => {
			return profile.populationTrend?.changeRate;
		},
		reading: "good",
	},
	"rent.apartments": {
		difference: "relative",
		format: (value) => {
			return `${formatNumber(value, 1)} € / m² / mois`;
		},
		read: (profile) => {
			return profile.rents?.apartments?.rentPerSquareMeter;
		},
		reading: ["plus cher", "moins cher"],
	},
	"rent.houses": {
		difference: "relative",
		format: (value) => {
			return `${formatNumber(value, 1)} € / m² / mois`;
		},
		read: (profile) => {
			return profile.rents?.houses?.rentPerSquareMeter;
		},
		reading: ["plus cher", "moins cher"],
	},
	"rent.yield": {
		difference: "points",
		format: percent,
		read: (profile) => {
			return profile.rents?.grossYield;
		},
		reading: ["rendement plus élevé", "rendement plus faible"],
	},
	"sale.apartments": {
		difference: "relative",
		format: (value) => {
			return `${euros(value)} / m²`;
		},
		read: (profile) => {
			return profile.realEstate?.apartments?.medianPricePerSquareMeter;
		},
		reading: ["plus cher", "moins cher"],
	},
	"sale.houses": {
		difference: "relative",
		format: (value) => {
			return `${euros(value)} / m²`;
		},
		read: (profile) => {
			return profile.realEstate?.houses?.medianPricePerSquareMeter;
		},
		reading: ["plus cher", "moins cher"],
	},
	"school.high": {
		difference: "relative",
		format: perTenThousand,
		read: (profile) => {
			return ratio(profile.schools?.highSchools, profile.population);
		},
		reading: ["plus par habitant", "moins par habitant"],
	},
	"school.middle": {
		difference: "relative",
		format: perTenThousand,
		read: (profile) => {
			return ratio(profile.schools?.middleSchools, profile.population);
		},
		reading: ["plus par habitant", "moins par habitant"],
	},
	"school.primary": {
		difference: "relative",
		format: perTenThousand,
		read: (profile) => {
			return ratio(profile.schools?.primarySchools, profile.population);
		},
		reading: ["plus par habitant", "moins par habitant"],
	},
	"tax.developedLand": {
		difference: "points",
		format: percent,
		read: (profile) => {
			return profile.localTaxes?.developedLandRate;
		},
		reading: "bad",
	},
	"tax.development": {
		difference: "points",
		format: percent,
		read: (profile) => {
			return profile.developmentTax?.baseRate;
		},
		reading: "bad",
	},
	"tax.secondaryHousing": {
		difference: "points",
		format: percent,
		read: (profile) => {
			return profile.localTaxes?.secondaryHousingRate;
		},
		reading: "bad",
	},
	"tax.undevelopedLand": {
		difference: "points",
		format: percent,
		read: (profile) => {
			return profile.localTaxes?.undevelopedLandRate;
		},
		reading: "bad",
	},
	"tax.wasteCollection": {
		difference: "points",
		format: percent,
		read: (profile) => {
			return profile.localTaxes?.wasteCollectionRate;
		},
		reading: "bad",
	},
	"unemployment": {
		difference: "points",
		format: percent,
		read: (profile) => {
			return profile.employment?.unemploymentRate;
		},
		reading: "bad",
	},
} as const satisfies Record<string, Metric>;

export type MetricId = keyof typeof METRICS;

/** Facilities counted per 10 000 inhabitants, to compare communes of any size. */
const FACILITY_PREFIX = "facility.";
/** Offences compared by their rate per 1 000 inhabitants (or dwellings). */
const OFFENCE_PREFIX = "offence.";
const MEDIAN_INDEX = 0.5;
const COUNT_METRIC = /^(?:facility\.|offence\.|school\.)/u;

const getMedian = (values: number[]) => {
	if (values.length === 0) {
		return undefined;
	}

	const sorted = values.toSorted((left, right) => {
		return left - right;
	});

	const middle = Math.floor((sorted.length - 1) * MEDIAN_INDEX);
	const upper = sorted[Math.ceil((sorted.length - 1) * MEDIAN_INDEX)] ?? 0;

	return ((sorted[middle] ?? 0) + upper) / 2;
};

export const getFacilityMetric = (kind: string) => {
	return `${FACILITY_PREFIX}${kind}`;
};

export const getOffenceMetric = (label: string) => {
	return `${OFFENCE_PREFIX}${label}`;
};

/**
 * @param profile - Profile of a commune.
 * @returns The facility counts per 10 000 inhabitants, by facility kind.
 */
const readFacilities = (profile: CityProfileOutput) => {
	return Object.entries(profile.localServices?.facilityCounts ?? {}).flatMap(([kind, count]) => {
		const value = ratio(count, profile.population);

		return value === undefined ? [] : [[getFacilityMetric(kind), value] as const];
	});
};

const readOffences = (profile: CityProfileOutput) => {
	return (profile.crime?.offences ?? []).flatMap((offence) => {
		return offence.ratePerThousand === undefined
			? []
			: [[getOffenceMetric(offence.label), offence.ratePerThousand] as const];
	});
};

/**
 * @param profiles - Every covered commune.
 * @returns The median of each metric over the communes that have a value, by metric identifier.
 */
export const computeNationalMedians = (profiles: readonly CityProfileOutput[]): NationalMedians => {
	const valuesByMetric = new Map<string, number[]>();

	const add = (metric: string, value: number | undefined) => {
		if (value === undefined || !Number.isFinite(value)) {
			return;
		}

		/*
		 * The counts are zero in most communes, so the median of all of them would be 0: compare with the
		 * communes that have at least one.
		 */
		if (COUNT_METRIC.test(metric) && value <= 0) {
			return;
		}

		const values = valuesByMetric.get(metric) ?? [];

		values.push(value);
		valuesByMetric.set(metric, values);
	};

	for (const profile of profiles) {
		for (const [id, metric] of Object.entries(METRICS) as [string, Metric][]) {
			add(id, metric.read(profile));
		}

		for (const [metric, value] of [...readFacilities(profile), ...readOffences(profile)]) {
			add(metric, value);
		}
	}

	return Object.fromEntries(
		Array.from(valuesByMetric, ([metric, values]) => {
			return [metric, getMedian(values)];
		}),
	);
};

const describeGap = (value: number, median: number, difference: Metric["difference"]) => {
	if (difference === "points") {
		const gap = value - median;

		return `${gap > 0 ? "+" : ""}${formatNumber(gap, 1)} pt`;
	}

	if (median === 0) {
		return undefined;
	}

	const gap = ((value - median) / Math.abs(median)) * 100;

	return `${gap > 0 ? "+" : ""}${formatNumber(gap)} %`;
};

const ABOUT_EQUAL = 0.005;

/**
 * @param options - The value to compare and the median it is compared with.
 * @param options.difference - How the gap is expressed.
 * @param options.format - Formats the median.
 * @param options.median - National median of the metric.
 * @param options.reading - How to interpret a value above the median.
 * @param options.value - Value of the commune.
 * @returns The comparison, or `undefined` without a median.
 */
export const compareWithMedian = ({
	difference,
	format,
	median,
	reading,
	value,
}: {
	difference: Metric["difference"];
	format: (value: number) => string;
	median: number | undefined;
	reading: Reading;
	value: number | undefined;
}): Comparison | undefined => {
	// A zero median compares with nothing: the figure is shown without comparison.
	if (value === undefined || median === undefined || median === 0) {
		return undefined;
	}

	const gap = describeGap(value, median, difference);
	const isAbove = value > median * (1 + ABOUT_EQUAL);
	const isBelow = value < median * (1 - ABOUT_EQUAL);

	if (gap === undefined || (!isAbove && !isBelow)) {
		return { gap: "proche de la médiane", median: format(median), tone: "neutral" };
	}

	if (reading === "good" || reading === "bad") {
		const isFavorable = (reading === "good") === isAbove;

		return {
			gap: `${gap} · ${isFavorable ? "favorable" : "défavorable"}`,
			median: format(median),
			tone: isFavorable ? "favorable" : "unfavorable",
		};
	}

	return {
		gap: `${gap} · ${isAbove ? reading[0] : reading[1]}`,
		median: format(median),
		tone: "neutral",
	};
};

export const getMetricComparison = (
	id: MetricId,
	value: number | undefined,
	medians: NationalMedians,
) => {
	const metric: Metric = METRICS[id];

	return compareWithMedian({
		difference: metric.difference,
		format: metric.format,
		median: medians[id],
		reading: metric.reading,
		value,
	});
};

/*
 * The hospitals, police, gendarmerie and stations are present or not, whatever the population: a rate per
 * inhabitants says nothing about them.
 */
const UNCOMPARED_FACILITIES = new Set(["gendarmerie", "hospital", "police", "trainStation"]);

export const getFacilityComparison = (
	kind: string,
	count: number | undefined,
	population: number,
	medians: NationalMedians,
) => {
	if (UNCOMPARED_FACILITIES.has(kind)) {
		return undefined;
	}

	return compareWithMedian({
		difference: "relative",
		format: perTenThousand,
		median: medians[getFacilityMetric(kind)],
		reading: ["plus par habitant", "moins par habitant"],
		value: ratio(count, population),
	});
};

export const getOffenceComparison = (
	label: string,
	ratePerThousand: number | undefined,
	medians: NationalMedians,
) => {
	return compareWithMedian({
		difference: "relative",
		format: perThousand,
		median: medians[getOffenceMetric(label)],
		reading: "bad",
		value: ratePerThousand,
	});
};
