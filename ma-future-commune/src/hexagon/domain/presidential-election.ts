type ElectionRound = {
	/** Blank and null ballots as a share of the voters, in percent with one decimal. */
	readonly blankOrNullShare: number;
	/** Candidates sorted by decreasing share of expressed votes. */
	readonly candidates: readonly {
		/** First name then last name, as published (e.g. `Emmanuel MACRON`). */
		readonly name: string;
		/** Share of the expressed votes, in percent with one decimal. */
		readonly share: number;
		readonly votes: number;
	}[];
	/** `1` for the first round, `2` for the runoff. */
	readonly round: 1 | 2;
	/** Voters as a share of the registered voters, in percent with one decimal. */
	readonly turnout: number;
};

export class PresidentialElection {
	/**
	 * Both rounds of the latest presidential election, aggregated over the commune's polling
	 * stations.
	 */
	public readonly rounds: readonly ElectionRound[];

	/** Year of the election. */
	public readonly year: number;

	public constructor(properties: Pick<PresidentialElection, "rounds" | "year">) {
		this.rounds = properties.rounds;
		this.year = properties.year;
	}
}
