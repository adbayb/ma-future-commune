import type { SchoolOfferPort } from "../../hexagon";
import { SchoolOffer } from "../../hexagon";
import type { GetJson } from "../http";
import {
	lookupInBatches,
	toArray,
	toNumber,
	toOdsqlList,
	toOdsqlString,
	toRecord,
	toText,
} from "../http";

const RECORDS_URL =
	"https://data.education.gouv.fr/api/explore/v2.1/catalog/datasets/fr-en-annuaire-education/records";

const FIELD_BY_TYPE: Record<string, keyof SchoolOffer> = {
	Collège: "middleSchools",
	Ecole: "primarySchools",
	Lycée: "highSchools",
};

/**
 * Paris, Lyon and Marseille: the directory files their schools under arrondissement codes, which
 * are not part of the commune directory, so they are summed into the parent commune.
 */
const ARRONDISSEMENT_CODES: Readonly<Record<string, readonly string[]>> = {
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

const PARENT_BY_ARRONDISSEMENT = new Map(
	Object.entries(ARRONDISSEMENT_CODES).flatMap(([parent, children]) => {
		return children.map((child) => {
			return [child, parent] as const;
		});
	}),
);

/** Three school types per commune: 30 communes stay below the 100 grouped rows API limit. */
const BATCH_SIZE = 30;
const PAGE_SIZE = 100;

/** Annuaire de l'éducation (Ministère de l'Éducation nationale): open schools per commune. */
export class DataEducationGouvSchoolOfferAdapter implements SchoolOfferPort {
	private readonly getJson: GetJson;

	public constructor(getJson: GetJson) {
		this.getJson = getJson;
	}

	public async findByCityCodes(cityCodes: readonly string[]) {
		const { getJson } = this;

		return lookupInBatches({
			batchSize: BATCH_SIZE,
			cityCodes,
			async fetchBatch(batch) {
				const types = toOdsqlList(Object.keys(FIELD_BY_TYPE));

				const codes = batch.flatMap((code) => {
					return [code, ...(ARRONDISSEMENT_CODES[code] ?? [])];
				});

				const where = `code_commune IN (${toOdsqlList(codes)}) AND type_etablissement IN (${types}) AND etat=${toOdsqlString("OUVERT")}`;
				const results: unknown[] = [];

				// Arrondissements add many grouped rows, so page until a short page is returned.
				for (let offset = 0; ; offset += PAGE_SIZE) {
					const query = new URLSearchParams({
						group_by: "code_commune,type_etablissement",
						limit: String(PAGE_SIZE),
						offset: String(offset),
						order_by: "code_commune,type_etablissement",
						select: "code_commune,type_etablissement,count(*) as total",
						where,
					}).toString();

					const response = toRecord(await getJson(`${RECORDS_URL}?${query}`));
					const page = toArray(response.results);

					results.push(...page);

					if (page.length < PAGE_SIZE) {
						break;
					}
				}

				const offers = new Map<string, SchoolOffer>();

				for (const result of results) {
					const record = toRecord(result);
					const rawCode = toText(record.code_commune);
					const cityCode = PARENT_BY_ARRONDISSEMENT.get(rawCode ?? "") ?? rawCode;
					const field = FIELD_BY_TYPE[toText(record.type_etablissement) ?? ""];

					if (cityCode !== undefined && field !== undefined) {
						const current = offers.get(cityCode);

						const counts = {
							highSchools: current?.highSchools ?? 0,
							middleSchools: current?.middleSchools ?? 0,
							primarySchools: current?.primarySchools ?? 0,
						};

						counts[field] += toNumber(record.total) ?? 0;
						offers.set(cityCode, new SchoolOffer(counts));
					}
				}

				return offers;
			},
			source: "data.education.gouv.fr",
		});
	}
}
