type PlannedTransport = {
	readonly name: string;
	readonly station: string;
	readonly status: string;
};

type TransportLine = {
	readonly name: string;
	readonly mode: string;
	readonly stations: readonly string[];
};

export class Transport {
	public readonly lines: readonly TransportLine[];

	/** Undefined when the planned-station source or its geographic lookup failed. */
	public readonly planned: readonly PlannedTransport[] | undefined;

	public readonly source: "ile-de-france-mobilites" | "sncf";

	public constructor(properties: Pick<Transport, "lines" | "planned" | "source">) {
		this.lines = properties.lines;
		this.planned = properties.planned;
		this.source = properties.source;
	}
}
