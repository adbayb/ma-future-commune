import { BroadbandCoverage } from "../../hexagon";
import type { BroadbandCoveragePort } from "../../hexagon";
import type { GetText } from "../http";
import { lookupInBatches, parseCsv, toNumber } from "../http";

// "Ma connexion internet" (Arcep): eligibility per commune and technology, latest quarter.
const FILE_URL =
	"https://data.arcep.fr/fixe/maconnexioninternet/statistiques/last/commune/commune_techno.csv";

// Rows exist per premises type (homes, businesses); `all` sums them.
const ALL_PREMISES = "all";

/** Fibre (FTTH) eligibility of homes and business premises, from a single national file. */
export class ArcepBroadbandCoverageAdapter implements BroadbandCoveragePort {
	private readonly getText: GetText;

	public constructor(getText: GetText) {
		this.getText = getText;
	}

	public async findByCityCodes(cityCodes: readonly string[]) {
		const { getText } = this;

		return lookupInBatches({
			batchSize: Math.max(cityCodes.length, 1),
			cityCodes,
			async fetchBatch(batch) {
				const requested = new Set(batch);
				const rows = parseCsv(await getText(FILE_URL), ";");

				return rows.flatMap((row) => {
					const cityCode = row.code_insee ?? "";
					const premises = toNumber(row.nbr);
					const fibreEligiblePremises = toNumber(row.elig_ftth);

					if (
						row.type !== ALL_PREMISES ||
						!requested.has(cityCode) ||
						premises === undefined ||
						fibreEligiblePremises === undefined
					) {
						return [];
					}

					const coverage = new BroadbandCoverage({
						date: row.date ?? "",
						fibreEligiblePremises,
						premises,
					});

					return [[cityCode, coverage] as const];
				});
			},
			missingRecords: "reject",
			source: "Arcep (fibre)",
		});
	}
}
