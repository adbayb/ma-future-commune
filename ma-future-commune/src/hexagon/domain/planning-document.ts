type PlanningDocumentKind = "CC" | "PLU" | "PLUi" | "POS" | "RNU";

/**
 * Urban planning rules in force: a local plan (PLU), an intercommunal one (PLUi), a communal map
 * (carte communale), an outdated land-use plan (POS), or the national rules (RNU) by default.
 */
export class PlanningDocument {
	/** ISO date (`YYYY-MM-DD`) of the latest approval, when known. */
	public readonly approvalDate: string | undefined;

	public readonly kind: PlanningDocumentKind;

	public constructor(properties: Pick<PlanningDocument, "approvalDate" | "kind">) {
		this.approvalDate = properties.approvalDate;
		this.kind = properties.kind;
	}
}
