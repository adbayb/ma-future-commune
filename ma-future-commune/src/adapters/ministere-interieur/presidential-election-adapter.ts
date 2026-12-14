import { PresidentialElection } from "../../hexagon/domain/presidential-election";
import type { PresidentialElectionPort } from "../../hexagon/ports/driven/presidential-election-port";
import type { GetBytes } from "../http";
import { iterateCsvRows, lookupInBatches, toNumber } from "../http";

/*
 * Final results of the 2022 presidential election by commune (Ministère de l'Intérieur), one file
 * per round. The `/datasets/r/<id>` permalinks redirect to the current file of each resource.
 */
const YEAR = 2022;
const RESOURCE_URL = "https://www.data.gouv.fr/fr/datasets/r/";

const ROUNDS = [
	{ round: 1, url: `${RESOURCE_URL}aae19572-df6d-4e05-ab09-06430ca8acde` },
	{ round: 2, url: `${RESOURCE_URL}11a736be-748f-470b-b2c6-b8ba09b48938` },
] as const;

// Overseas "departments" of the files: the commune code (3 digits) completes a 97 or 98 prefix.
const OVERSEAS_PREFIXES: Readonly<Record<string, string>> = {
	ZA: "97",
	ZB: "97",
	ZC: "97",
	ZD: "97",
	ZM: "97",
	ZN: "98",
	ZP: "98",
	ZS: "97",
	ZW: "98",
	ZX: "97",
};

type Round = PresidentialElection["rounds"][number];

/**
 * Presidential election results of both rounds, from two national files. Paris, Lyon and Marseille
 * are published as a whole (75056, 69123, 13055). French citizens abroad (`ZZ`) are skipped.
 */
export class MinistereInterieurPresidentialElectionAdapter implements PresidentialElectionPort {
	private readonly getBytes: GetBytes;

	public constructor(getBytes: GetBytes) {
		this.getBytes = getBytes;
	}

	private static readCandidates(
		row: readonly string[],
		expressed: number,
		columns: CandidateColumns,
	) {
		const candidates = [];

		for (
			let start = columns.firstCandidate;
			start < row.length;
			start += CANDIDATE_GROUP_SIZE
		) {
			const votes = toNumber(row[start + columns.votesOffset]);
			const lastName = row[start + columns.lastNameOffset] ?? "";
			const firstName = row[start + columns.firstNameOffset] ?? "";

			if (votes !== undefined && lastName !== "") {
				candidates.push({
					name: `${firstName} ${lastName}`.trim(),
					share: MinistereInterieurPresidentialElectionAdapter.toPercent(
						votes,
						expressed,
					),
					votes,
				});
			}
		}

		return candidates;
	}

	private static readRound(round: 1 | 2, bytes: Uint8Array, requested: ReadonlySet<string>) {
		// The files are encoded in Windows-1252, not UTF-8.
		const text = new TextDecoder("windows-1252").decode(bytes);
		const rows = iterateCsvRows(text, ";");
		const header = rows.next().value ?? [];

		const column = (name: string) => {
			return header.indexOf(name);
		};

		const firstCandidate = column("N°Panneau");
		const lastNameOffset = column("Nom") - firstCandidate;
		const firstNameOffset = column("Prénom") - firstCandidate;
		const votesOffset = column("Voix") - firstCandidate;
		const result = new Map<string, Round>();

		for (const row of rows) {
			const cityCode = MinistereInterieurPresidentialElectionAdapter.toCityCode(
				row[column("Code du département")] ?? "",
				row[column("Code de la commune")] ?? "",
			);

			const registered = toNumber(row[column("Inscrits")]);
			const voters = toNumber(row[column("Votants")]);
			const expressed = toNumber(row[column("Exprimés")]);
			const blank = toNumber(row[column("Blancs")]);
			const invalid = toNumber(row[column("Nuls")]);

			if (
				firstCandidate < 0 ||
				cityCode === undefined ||
				!requested.has(cityCode) ||
				registered === undefined ||
				voters === undefined ||
				expressed === undefined ||
				blank === undefined ||
				invalid === undefined ||
				registered <= 0 ||
				voters <= 0 ||
				expressed <= 0
			) {
				continue;
			}

			const candidates = MinistereInterieurPresidentialElectionAdapter.readCandidates(
				row,
				expressed,
				{
					firstCandidate,
					firstNameOffset,
					lastNameOffset,
					votesOffset,
				},
			);

			candidates.sort((first, second) => {
				return second.votes - first.votes;
			});

			result.set(cityCode, {
				blankOrNullShare: MinistereInterieurPresidentialElectionAdapter.toPercent(
					blank + invalid,
					voters,
				),
				candidates,
				round,
				turnout: MinistereInterieurPresidentialElectionAdapter.toPercent(
					voters,
					registered,
				),
			});
		}

		return result;
	}

	private static toCityCode(departmentCode: string, communeCode: string) {
		const prefix = OVERSEAS_PREFIXES[departmentCode];

		if (prefix !== undefined) {
			return `${prefix}${communeCode}`;
		}

		return departmentCode.startsWith("Z") ? undefined : `${departmentCode}${communeCode}`;
	}

	private static toPercent(part: number, total: number) {
		return Math.round((part / total) * 1000) / 10;
	}

	public async findByCityCodes(cityCodes: readonly string[]) {
		const { getBytes } = this;

		return lookupInBatches({
			batchSize: Math.max(cityCodes.length, 1),
			cityCodes,
			async fetchBatch(batch) {
				const requested = new Set(batch);

				const roundsByCity = await Promise.all(
					ROUNDS.map(async ({ round, url }) => {
						return MinistereInterieurPresidentialElectionAdapter.readRound(
							round,
							await getBytes(url),
							requested,
						);
					}),
				);

				return batch.flatMap((cityCode) => {
					const rounds = roundsByCity.flatMap((byCity) => {
						const found = byCity.get(cityCode);

						return found === undefined ? [] : [found];
					});

					// Both rounds are needed: a commune without a second-round result has no data.
					return rounds.length === ROUNDS.length
						? [[cityCode, new PresidentialElection({ rounds, year: YEAR })] as const]
						: [];
				});
			},
			missingRecords: "reject",
			source: "Ministère de l'Intérieur (présidentielle)",
		});
	}
}

/*
 * The header names the candidate columns once (`N°Panneau;Sexe;Nom;Prénom;Voix;% Voix/Ins;% Voix/Exp`)
 * but each row repeats that group of columns once per candidate: the candidates are read by position.
 */
const CANDIDATE_GROUP_SIZE = 7;

type CandidateColumns = {
	firstCandidate: number;
	firstNameOffset: number;
	lastNameOffset: number;
	votesOffset: number;
};
