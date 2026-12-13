import type { PresidentialElection } from "../../hexagon/domain/presidential-election";
import type { PresidentialElectionPort } from "../../hexagon/ports/driven/presidential-election-port";
import type { GetBytes } from "../http";
import { lookupInBatches, parseCsv, toNumber } from "../http";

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

const CARRIAGE_RETURN_AT_END = /\r$/u;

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

	public async findByCityCodes(cityCodes: readonly string[]) {
		const { getBytes } = this;

		return lookupInBatches({
			batchSize: Math.max(cityCodes.length, 1),
			cityCodes,
			async fetchBatch(batch) {
				const requested = new Set(batch);

				const roundsByCity = await Promise.all(
					ROUNDS.map(async ({ round, url }) => {
						return readRound(round, await getBytes(url), requested);
					}),
				);

				return batch.flatMap((cityCode) => {
					const rounds = roundsByCity.flatMap((byCity) => {
						const found = byCity.get(cityCode);

						return found === undefined ? [] : [found];
					});

					// Both rounds are needed: a commune without a second-round result has no data.
					return rounds.length === ROUNDS.length
						? [[cityCode, { rounds, year: YEAR }] as const]
						: [];
				});
			},
			missingRecords: "reject",
			source: "Ministère de l'Intérieur (présidentielle)",
		});
	}
}

const toCityCode = (departmentCode: string, communeCode: string) => {
	const prefix = OVERSEAS_PREFIXES[departmentCode];

	if (prefix !== undefined) {
		return `${prefix}${communeCode}`;
	}

	return departmentCode.startsWith("Z") ? undefined : `${departmentCode}${communeCode}`;
};

const toPercent = (part: number, total: number) => {
	return Math.round((part / total) * 1000) / 10;
};

/*
 * The candidates are repeated in groups of columns sharing the same headers (`Nom`, `Prénom`,
 * `Voix`, ...): the nth repeat is renamed `Nom_n` so that each cell stays reachable by name.
 */
const withUniqueHeaders = (text: string) => {
	const lineEnd = text.indexOf("\n");
	const seen = new Map<string, number>();

	const header = text
		.slice(0, lineEnd)
		.replace(CARRIAGE_RETURN_AT_END, "")
		.split(";")
		.map((column) => {
			const count = seen.get(column) ?? 0;

			seen.set(column, count + 1);

			return count === 0 ? column : `${column}_${count}`;
		});

	return `${header.join(";")}${text.slice(lineEnd)}`;
};

const readRound = (round: 1 | 2, bytes: Uint8Array, requested: ReadonlySet<string>) => {
	// The files are encoded in Windows-1252, not UTF-8.
	const text = new TextDecoder("windows-1252").decode(bytes);
	const rows = parseCsv(withUniqueHeaders(text), ";");
	const result = new Map<string, Round>();

	for (const row of rows) {
		const cityCode = toCityCode(
			row["Code du département"] ?? "",
			row["Code de la commune"] ?? "",
		);

		const registered = toNumber(row.Inscrits);
		const voters = toNumber(row.Votants);
		const expressed = toNumber(row["Exprimés"]);
		const blank = toNumber(row.Blancs);
		const invalid = toNumber(row.Nuls);

		if (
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

		const candidates = [];

		for (let index = 0; row[suffix("Nom", index)] !== undefined; index += 1) {
			const votes = toNumber(row[suffix("Voix", index)]);
			const lastName = row[suffix("Nom", index)] ?? "";
			const firstName = row[suffix("Prénom", index)] ?? "";

			if (votes !== undefined && lastName !== "") {
				candidates.push({
					name: `${firstName} ${lastName}`.trim(),
					share: toPercent(votes, expressed),
					votes,
				});
			}
		}

		candidates.sort((first, second) => {
			return second.votes - first.votes;
		});

		result.set(cityCode, {
			blankOrNullShare: toPercent(blank + invalid, voters),
			candidates,
			round,
			turnout: toPercent(voters, registered),
		});
	}

	return result;
};

const suffix = (column: string, index: number) => {
	return index === 0 ? column : `${column}_${index}`;
};
