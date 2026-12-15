import { PlanningDocument } from "../../hexagon";
import type { PlanningDocumentPort } from "../../hexagon";
import { FakeCityDataLookupAdapter } from "../city-data-lookup/fake-city-data-lookup-adapter";

const SAMPLE: Readonly<Record<string, PlanningDocument>> = {
	"44109": new PlanningDocument({ approvalDate: "2026-05-18", kind: "PLUi" }),
	"56260": new PlanningDocument({ approvalDate: "2024-02-02", kind: "PLU" }),
	"74010": new PlanningDocument({ approvalDate: "2026-03-26", kind: "PLUi" }),
	"78646": new PlanningDocument({ approvalDate: "2024-01-15", kind: "PLU" }),
};

/** Demo data of planning documents, served in place of the real provider. */
export class FakePlanningDocumentAdapter
	extends FakeCityDataLookupAdapter<PlanningDocument>
	implements PlanningDocumentPort
{
	public constructor() {
		super(SAMPLE);
	}
}
