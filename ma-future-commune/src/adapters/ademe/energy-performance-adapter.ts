import type { EnergyPerformance } from "../../hexagon/domain/energy-performance";
import type { EnergyPerformancePort } from "../../hexagon/ports/driven/energy-performance-port";
import type { GetJson } from "../http";
import { lookupInBatches, toArray, toNumber, toRecord, toText } from "../http";

// ADEME "DPE Logements existants (depuis juillet 2021)" (Data Fair API, aggregated server-side).
const DATASET_URL = "https://data.ademe.fr/data-fair/api/v1/datasets/dpe03existant";
const CLASSES = ["A", "B", "C", "D", "E", "F", "G"] as const;
// Below the 1,000 buckets limit of the API once arrondissements are added.
const BATCH_SIZE = 200;

// The source is keyed by arrondissement for the three cities with arrondissements.
const ARRONDISSEMENTS: Readonly<Record<string, readonly string[]>> = {
	"13055": Array.from({ length: 16 }, (_, index) => {
		return `132${String(index + 1).padStart(2, "0")}`;
	}),
	"69123": Array.from({ length: 9 }, (_, index) => {
		return `6938${index + 1}`;
	}),
	"75056": Array.from({ length: 20 }, (_, index) => {
		return `751${String(index + 1).padStart(2, "0")}`;
	}),
};

/**
 * Counts of energy performance diagnostics (DPE) of existing homes per class, aggregated by the
 * ADEME API (no row download). Arrondissement codes are summed into their municipality code (Paris,
 * Lyon, Marseille). The counts are diagnostics done, not the housing stock.
 */
export class AdemeEnergyPerformanceAdapter implements EnergyPerformancePort {
	private readonly getJson: GetJson;

	public constructor(getJson: GetJson) {
		this.getJson = getJson;
	}

	private static async fetchPerformances(
		getJson: GetJson,
		cityCodes: readonly string[],
		year: number,
	) {
		const sourceCodes = cityCodes.flatMap((code) => {
			return [code, ...(ARRONDISSEMENTS[code] ?? [])];
		});

		const query = new URLSearchParams({
			agg_size: `${sourceCodes.length};${CLASSES.length}`,
			field: "code_insee_ban;etiquette_dpe",
			qs: `code_insee_ban:(${sourceCodes
				.map((code) => {
					return `"${code}"`;
				})
				.join(" OR ")})`,
			size: "0",
		});

		const response = toRecord(await getJson(`${DATASET_URL}/values_agg?${query.toString()}`));
		const countsBySourceCode = new Map<string, Record<string, number>>();

		for (const bucket of toArray(response.aggs)) {
			const { aggs, value } = toRecord(bucket);
			const sourceCode = toText(value);

			if (sourceCode === undefined) {
				continue;
			}

			const counts: Record<string, number> = {};

			for (const classBucket of toArray(aggs)) {
				const { total, value: energyClass } = toRecord(classBucket);

				counts[toText(energyClass) ?? ""] = toNumber(total) ?? 0;
			}

			countsBySourceCode.set(sourceCode, counts);
		}

		return cityCodes.flatMap((cityCode) => {
			const parts = [cityCode, ...(ARRONDISSEMENTS[cityCode] ?? [])].flatMap((code) => {
				const counts = countsBySourceCode.get(code);

				return counts === undefined ? [] : [counts];
			});

			if (parts.length === 0) {
				return [];
			}

			const total = (energyClass: string) => {
				return parts.reduce((sum, counts) => {
					return sum + (counts[energyClass] ?? 0);
				}, 0);
			};

			const performance: EnergyPerformance = {
				dwellingsByClass: {
					A: total("A"),
					B: total("B"),
					C: total("C"),
					D: total("D"),
					E: total("E"),
					F: total("F"),
					G: total("G"),
				},
				year,
			};

			return [[cityCode, performance] as const];
		});
	}

	public async findByCityCodes(cityCodes: readonly string[]) {
		const year = await this.findLatestYear();
		const { getJson } = this;

		return lookupInBatches({
			batchSize: BATCH_SIZE,
			cityCodes,
			async fetchBatch(batch) {
				return AdemeEnergyPerformanceAdapter.fetchPerformances(getJson, batch, year);
			},
			// Communes without any diagnostic are absent from the aggregation, not failures.
			source: "ADEME (DPE)",
		});
	}

	private async findLatestYear() {
		try {
			const response = toRecord(
				await this.getJson(
					`${DATASET_URL}/metric_agg?${new URLSearchParams({
						field: "date_etablissement_dpe",
						metric: "max",
					}).toString()}`,
				),
			);

			const year = Number(toText(response.metric)?.slice(0, 4));

			if (!Number.isInteger(year)) {
				throw new TypeError("Latest diagnostic date not found");
			}

			return year;
		} catch (error) {
			throw new Error("[ADEME (DPE)] Latest diagnostic year unavailable", { cause: error });
		}
	}
}
