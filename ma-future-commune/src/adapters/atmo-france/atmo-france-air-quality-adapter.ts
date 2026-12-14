import { AirQuality } from "../../hexagon/domain/air-quality";
import type { AirQualityPort } from "../../hexagon/ports/driven/air-quality-port";
import type { GetText } from "../http";
import { iterateCsv, lookupInBatches, toNumber } from "../http";

/*
 * Atmo Data WFS (Atmo France, ODbL): `ind_atmo` is the daily ATMO index per commune published by
 * the regional observatories (AASQA); it holds more than 35 million rows, so one request per month.
 */
const WFS_URL = "https://data.atmo-france.org/geoserver/ind/ows";
const MONTHS = 12;
const GOOD_MAX_INDEX = 2;
const BAD_MIN_INDEX = 4;
// A few missing days are tolerated, a commune observed on one day only is not representative.
const MIN_OBSERVED_DAYS = 300;
const DAYS_IN_LEAP_YEAR = 366;

/**
 * Daily ATMO index of the last full calendar year. Communes are keyed by their own INSEE code (Lyon
 * and Marseille are published as municipalities too); Paris and communes without a regional feed
 * (Corsica, Réunion, Mayotte, part of Île-de-France in the year) are omitted. When two
 * observatories publish the same day, the worst index is kept.
 */
export class AtmoFranceAirQualityAdapter implements AirQualityPort {
	private readonly getText: GetText;

	private readonly now: () => Date;

	public constructor(
		getText: GetText,
		now: () => Date = () => {
			return new Date();
		},
	) {
		this.getText = getText;
		this.now = now;
	}

	private static getDayOfYear(date: string) {
		const time = Date.parse(`${date}T00:00:00Z`);

		return Number.isNaN(time)
			? undefined
			: Math.floor((time - Date.UTC(new Date(time).getUTCFullYear(), 0, 1)) / 86_400_000);
	}

	private static toMonthUrl(year: number, month: number) {
		const monthText = String(month).padStart(2, "0");
		const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
		const filter = `date_ech BETWEEN '${year}-${monthText}-01' AND '${year}-${monthText}-${lastDay}'`;

		const parameters = new URLSearchParams({
			CQL_FILTER: filter,
			outputformat: "csv",
			propertyName: "code_zone,code_qual,date_ech",
			request: "GetFeature",
			service: "WFS",
			typeNames: "ind_atmo",
			version: "2.0.0",
		});

		return `${WFS_URL}?${parameters.toString()}`;
	}

	public async findByCityCodes(cityCodes: readonly string[]) {
		const { getText } = this;
		const year = this.now().getUTCFullYear() - 1;

		return lookupInBatches({
			batchSize: Math.max(cityCodes.length, 1),
			cityCodes,
			async fetchBatch(batch) {
				const requested = new Set(batch);
				// Index per day of the year (0 when unpublished), by commune.
				const indexes = new Map<string, Uint8Array>();

				for (let month = 1; month <= MONTHS; month += 1) {
					const text = await getText(AtmoFranceAirQualityAdapter.toMonthUrl(year, month));

					// The WFS can answer 200 with an error page or an empty body: fail loudly, never publish zero.
					if (!text.startsWith("FID,") || !text.includes("\n")) {
						throw new Error(
							`Atmo France returned no data for ${year}-${String(month).padStart(2, "0")}: ${text.slice(0, 200)}`,
						);
					}

					for (const row of iterateCsv(text, ",")) {
						const cityCode = row.code_zone ?? "";
						const index = toNumber(row.code_qual);
						const day = AtmoFranceAirQualityAdapter.getDayOfYear(row.date_ech ?? "");

						if (!requested.has(cityCode) || index === undefined || day === undefined) {
							continue;
						}

						const days = indexes.get(cityCode) ?? new Uint8Array(DAYS_IN_LEAP_YEAR);

						days[day] = Math.max(days[day] ?? 0, index);
						indexes.set(cityCode, days);
					}
				}

				return [...indexes].flatMap(([cityCode, days]) => {
					const published = [...days].filter((index) => {
						return index > 0;
					});

					if (published.length < MIN_OBSERVED_DAYS) {
						return [];
					}

					const total = published.reduce((sum, index) => {
						return sum + index;
					}, 0);

					const airQuality = new AirQuality({
						badDays: published.filter((index) => {
							return index >= BAD_MIN_INDEX;
						}).length,
						goodDays: published.filter((index) => {
							return index <= GOOD_MAX_INDEX;
						}).length,
						meanIndex: Math.round((total / published.length) * 100) / 100,
						observedDays: published.length,
						year,
					});

					return [[cityCode, airQuality] as const];
				});
			},
			missingRecords: "reject",
			source: "Atmo France (air quality)",
		});
	}
}
