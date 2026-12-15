import { Transport } from "../../hexagon";
import type { TransportPort } from "../../hexagon";
import { FakeCityDataLookupAdapter } from "../city-data-lookup/fake-city-data-lookup-adapter";

const SAMPLE: Readonly<Record<string, Transport>> = {
	"44109": new Transport({
		lines: [{ name: "Nantes - La Rochelle", mode: "Train", stations: ["Nantes"] }],
		planned: undefined,
		source: "sncf",
	}),
	"78646": new Transport({
		lines: [
			{ name: "C", mode: "RER", stations: ["Versailles Château Rive Gauche"] },
			{ name: "L", mode: "Train", stations: ["Versailles Rive Droite"] },
		],
		planned: [{ name: "Projet de liaison", station: "Versailles", status: "À l'étude" }],
		source: "ile-de-france-mobilites",
	}),
};

/** Demo data of transport lines, served in place of the real provider. */
export class FakeTransportAdapter
	extends FakeCityDataLookupAdapter<Transport>
	implements TransportPort
{
	public constructor() {
		super(SAMPLE);
	}
}
