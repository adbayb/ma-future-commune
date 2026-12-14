import type { PlanningDocumentPort } from "../../hexagon";
import { PlanningDocument } from "../../hexagon";
import type { GetJson } from "../http";
import { HttpError, lookupInBatches, toArray, toRecord, toText } from "../http";

type PlanningDocumentKind = PlanningDocument["kind"];

const GPU_URL = "https://www.geoportail-urbanisme.gouv.fr/api/document";
const GEO_API_URL = "https://geo.api.gouv.fr/communes";
const KINDS: ReadonlySet<string> = new Set<PlanningDocumentKind>(["CC", "PLU", "PLUi", "POS"]);
// Uploaded file names end with the approval date, e.g. `78490_PLU_20250213`.
const APPROVAL_DATE_PATTERN = /_(?<year>\d{4})(?<month>\d{2})(?<day>\d{2})(?:_|$)/u;

type GeoportailUrbanismePlanningDocumentOptions = {
	/** API Découpage administratif HTTP client, to find the intercommunality of a commune. */
	getGeoJson: GetJson;
	/** Géoportail de l'urbanisme HTTP client. */
	getGpuJson: GetJson;
};

/**
 * Géoportail de l'urbanisme (IGN, DGALN): planning documents in force, published either for the
 * commune or, for an intercommunal plan (PLUi), for its intercommunality.
 */
export class GeoportailUrbanismePlanningDocumentAdapter implements PlanningDocumentPort {
	private readonly getGeoJson: GetJson;

	private readonly getGpuJson: GetJson;

	public constructor(options: GeoportailUrbanismePlanningDocumentOptions) {
		this.getGeoJson = options.getGeoJson;
		this.getGpuJson = options.getGpuJson;
	}

	private static isMissingGrid(error: unknown, grid: string) {
		if (!(error instanceof HttpError) || error.status !== 400 || error.body === undefined) {
			return false;
		}

		let body: unknown;

		try {
			body = JSON.parse(error.body);
		} catch {
			return false;
		}

		const result = toRecord(body);
		const violations = toArray(result.violations);
		const violation = toRecord(violations[0]);

		return (
			result.code === 400 &&
			result.message === "Validation failed" &&
			violations.length === 1 &&
			violation.property === "grid" &&
			violation.message === `La valeur "${grid}" n'existe pas dans la table Grid.`
		);
	}

	/**
	 * A territory may list a safeguarded-sector plan (PSMV) or easements next to its main document.
	 *
	 * @param documents - The documents in force on a territory.
	 * @returns The most recently approved planning document, if any.
	 */
	private static selectLatest(documents: readonly Record<string, unknown>[]) {
		return documents
			.flatMap((document): PlanningDocument[] => {
				const kind = toText(document.type);

				if (kind === undefined || !KINDS.has(kind)) {
					return [];
				}

				const date = APPROVAL_DATE_PATTERN.exec(
					toText(document.originalName) ?? "",
				)?.groups;

				return [
					new PlanningDocument({
						approvalDate:
							date === undefined
								? undefined
								: `${date.year}-${date.month}-${date.day}`,
						kind: kind as PlanningDocumentKind,
					}),
				];
			})
			.toSorted((left, right) => {
				return (left.approvalDate ?? "").localeCompare(right.approvalDate ?? "");
			})
			.at(-1);
	}

	public async findByCityCodes(cityCodes: readonly string[]) {
		const { getGeoJson, getGpuJson } = this;

		const fetchDocuments = async (grid: string) => {
			try {
				return toArray(
					await getGpuJson(`${GPU_URL}?grid=${grid}&status=document.production`),
				).map((item) => {
					return toRecord(item);
				});
			} catch (error) {
				if (GeoportailUrbanismePlanningDocumentAdapter.isMissingGrid(error, grid)) {
					return [];
				}

				throw error;
			}
		};

		return lookupInBatches({
			batchSize: 1,
			cityCodes,
			async fetchBatch([cityCode = ""]) {
				const cityDocuments = await fetchDocuments(cityCode);

				const isRnu = cityDocuments.some((document) => {
					return toRecord(document.grid).rnu === true;
				});

				if (isRnu) {
					return [
						[
							cityCode,
							new PlanningDocument({ approvalDate: undefined, kind: "RNU" }),
						] as const,
					];
				}

				let document =
					GeoportailUrbanismePlanningDocumentAdapter.selectLatest(cityDocuments);

				if (document === undefined) {
					const intercommunalityCode = toText(
						toRecord(await getGeoJson(`${GEO_API_URL}/${cityCode}?fields=codeEpci`))
							.codeEpci,
					);

					document =
						intercommunalityCode === undefined
							? undefined
							: GeoportailUrbanismePlanningDocumentAdapter.selectLatest(
									await fetchDocuments(intercommunalityCode),
								);
				}

				return document === undefined ? [] : [[cityCode, document] as const];
			},
			source: "Géoportail de l'urbanisme",
		});
	}
}
