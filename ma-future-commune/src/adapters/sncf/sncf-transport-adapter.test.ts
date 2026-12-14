import { strToU8, zipSync } from "fflate";
import { describe, expect, test, vi } from "vitest";
import { Transport } from "../../hexagon/domain/transport";
import { SncfTransportAdapter } from "./sncf-transport-adapter";

describe(SncfTransportAdapter, () => {
	test("should match future train services to communes and exclude buses and expired services", async () => {
		const archive = zipSync({
			"calendar_dates.txt": strToU8(
				"service_id,date,exception_type\nfuture,20270101,1\nexpired,20251231,1\n",
			),
			"routes.txt": strToU8(
				"route_id,route_type,route_short_name,route_long_name\nr1,2,K9,Nantes - La Rochelle\nr2,3,,Car\nr3,2,K9,Nantes - La Rochelle\n",
			),
			"stop_times.txt": strToU8(
				"trip_id,stop_id,pickup_type,drop_off_type\nt1,p1,0,0\nt1,p1,0,0\nt1,p2,1,1\nt2,p1,0,0\nt3,p1,0,0\nt4,p1,0,0\n",
			),
			"stops.txt": strToU8(
				"stop_id,parent_station,stop_name\np1,StopArea:OCE87481002,Nantes\np2,StopArea:OCE87746008,Annecy\n",
			),
			"trips.txt": strToU8(
				"trip_id,route_id,service_id\nt1,r1,future\nt2,r2,future\nt3,r1,expired\nt4,r3,future\n",
			),
		});

		const adapter = new SncfTransportAdapter({
			getBytes: vi.fn().mockResolvedValue(archive),
			getJson: vi.fn().mockResolvedValue([
				{ codeinsee: "44109", codes_uic: "87481002;87481051" },
				{ codeinsee: "74010", codes_uic: "87746008" },
			]),
			today: "2026-12-05",
		});

		const result = await adapter.findByCityCodes(["44109", "74010"]);

		expect(result.get("44109")).toStrictEqual(
			new Transport({
				lines: [{ name: "Nantes - La Rochelle", mode: "Train", stations: ["Nantes"] }],
				planned: undefined,
				source: "sncf",
			}),
		);

		expect(result.has("74010")).toBe(false);
	});

	test("should reject an incomplete archive", async () => {
		const archive = zipSync({ "stops.txt": strToU8("stop_id\n") });

		const adapter = new SncfTransportAdapter({
			getBytes: vi.fn().mockResolvedValue(archive),
			getJson: vi.fn().mockResolvedValue([]),
			today: "2026-12-05",
		});

		await expect(adapter.findByCityCodes(["44109"])).rejects.toThrow("[SNCF (transports)]");
	});
});
