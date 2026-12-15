import { MedicalAccess } from "../../hexagon";
import type { MedicalAccessPort } from "../../hexagon";
import { FakeCityDataLookupAdapter } from "../city-data-lookup/fake-city-data-lookup-adapter";

const YEAR = 2024;

const sample = (apl: number, aplUnder65: number): MedicalAccess => {
	return new MedicalAccess({ apl, aplUnder65, year: YEAR });
};

// DREES APL 2024; Mayotte (97608) is not covered and 55050 (no inhabitant) has no row.
const SAMPLE: Readonly<Record<string, MedicalAccess>> = {
	"2A004": sample(3.985, 3.233),
	"01001": sample(1.953, 1.789),
	"02001": sample(2.887, 2.616),
	"13055": sample(5.201, 4.316),
	"21010": sample(4.839, 4.482),
	"21011": sample(3.045, 0.078),
	"44109": sample(4.687, 4.384),
	"56260": sample(4.2, 3.6),
	"69123": sample(4.601, 4.162),
	"74010": sample(5.132, 4.636),
	"75056": sample(5.497, 4.568),
	"78361": sample(2.4, 2.1),
	"78423": sample(3.6, 3.3),
	"78490": sample(2.954, 2.462),
	"78498": sample(2.9, 2.6),
	"78517": sample(3.1, 2.6),
	"78551": sample(4, 3.4),
	"78586": sample(2.7, 2.4),
	"78646": sample(4.4, 3.8),
	"97411": sample(4.842, 3.659),
};

/** Demo data of medical access, served in place of DREES. */
export class FakeMedicalAccessAdapter
	extends FakeCityDataLookupAdapter<MedicalAccess>
	implements MedicalAccessPort
{
	public constructor() {
		super(SAMPLE);
	}
}
