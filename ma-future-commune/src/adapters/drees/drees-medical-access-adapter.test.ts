import { strToU8, zipSync } from "fflate";
import { describe, expect, test, vi } from "vitest";
import { MedicalAccess } from "../../hexagon/domain/medical-access";
import { DreesMedicalAccessAdapter } from "./drees-medical-access-adapter";

const ATTACHMENT_URL =
	"https://data.drees.solidarites-sante.gouv.fr/api/explore/v2.1/catalog/datasets/530_l-accessibilite-potentielle-localisee-apl/attachments/indicateur_d_apl_aux_medecins_generalistes_xlsx";

// Strings 0-2 are the title and header texts, then the commune codes.
const STRINGS = [
	"Indicateur d'APL 2024",
	"Code commune INSEE",
	"APL aux médecins généralistes",
	"APL aux médecins généralistes de 65 ans ou moins ",
	"Population standardisée 2022 pour la médecine générale",
	"01001",
	"75101",
	"75102",
	"97608",
];

const text = (ref: string, id: number) => {
	return `<c r="${ref}" t="s"><v>${id}</v></c>`;
};

const num = (ref: string, value: string) => {
	return `<c r="${ref}"><v>${value}</v></c>`;
};

const toSheet = (rows: readonly string[]) => {
	return `<worksheet><sheetData>${rows.join("")}</sheetData></worksheet>`;
};

const toStrings = () => {
	const items = STRINGS.map((value) => {
		return `<si><t>${value}</t></si>`;
	});

	return `<sst>${items.join("")}</sst>`;
};

const RELATIONSHIPS =
	'<Relationships><Relationship Id="rId2" Type="worksheet" Target="worksheets/sheet2.xml"/><Relationship Id="rId3" Type="worksheet" Target="worksheets/sheet3.xml"/></Relationships>';

const WORKBOOK =
	'<workbook><sheets><sheet name="APL 2023" sheetId="2" r:id="rId2"/><sheet name="APL 2024" sheetId="3" r:id="rId3"/></sheets></workbook>';

const OLD_SHEET = toSheet([
	`<row r="9">${text("A9", 1)}${text("C9", 2)}${text("D9", 3)}${text("G9", 4)}</row>`,
]);

const LATEST_SHEET = toSheet([
	`<row r="1">${text("A1", 0)}</row>`,
	`<row r="9">${text("A9", 1)}${text("C9", 2)}${text("D9", 3)}${text("G9", 4)}</row>`,
	`<row r="11">${text("A11", 5)}${num("C11", "1.9530000000000001")}${num("D11", "1.7889999999999999")}${num("G11", "864.96699999999998")}</row>`,
	`<row r="12">${text("A12", 6)}${num("C12", "7.3170000000000002")}${num("D12", "6.0650000000000004")}${num("G12", "15219.674999999999")}</row>`,
	`<row r="13">${text("A13", 7)}${num("C13", "5.0")}${num("D13", "4.0")}${num("G13", "15219.674999999999")}</row>`,
	`<row r="14">${text("A14", 8)}<c r="C14" s="1"/></row>`,
]);

const createWorkbook = () => {
	return zipSync({
		"xl/_rels/workbook.xml.rels": strToU8(RELATIONSHIPS),
		"xl/sharedStrings.xml": strToU8(toStrings()),
		"xl/workbook.xml": strToU8(WORKBOOK),
		"xl/worksheets/sheet2.xml": strToU8(OLD_SHEET),
		"xl/worksheets/sheet3.xml": strToU8(LATEST_SHEET),
	});
};

const createAdapter = (archive = createWorkbook()) => {
	return new DreesMedicalAccessAdapter({
		getBytes: vi.fn().mockResolvedValue(archive),
		getJson: vi.fn().mockResolvedValue({
			attachments: [
				{ id: "apl_lisez_moi_pdf", url: "https://example.test/readme.pdf" },
				{ id: "indicateur_d_apl_aux_medecins_generalistes_xlsx", url: ATTACHMENT_URL },
			],
		}),
	});
};

describe(DreesMedicalAccessAdapter, () => {
	test("should read the latest vintage and average the arrondissements of a municipality", async () => {
		const result = await createAdapter().findByCityCodes(["01001", "75056", "97608"]);

		expect(result.get("01001")).toStrictEqual(
			new MedicalAccess({ apl: 1.953, aplUnder65: 1.789, year: 2024 }),
		);

		expect(result.get("75056")).toStrictEqual(
			new MedicalAccess({ apl: 6.159, aplUnder65: 5.033, year: 2024 }),
		);

		expect(result.has("97608")).toBe(false);
	});

	test("should request the attachment published for general practitioners", async () => {
		const getBytes = vi.fn().mockResolvedValue(createWorkbook());

		const adapter = new DreesMedicalAccessAdapter({
			getBytes,
			getJson: vi.fn().mockResolvedValue({
				attachments: [
					{ id: "indicateur_d_apl_aux_medecins_generalistes_xlsx", url: ATTACHMENT_URL },
				],
			}),
		});

		await adapter.findByCityCodes(["01001"]);
		expect(getBytes).toHaveBeenCalledWith(ATTACHMENT_URL);
	});

	test("should reject when the attachment is not published", async () => {
		const adapter = new DreesMedicalAccessAdapter({
			getBytes: vi.fn(),
			getJson: vi.fn().mockResolvedValue({ attachments: [] }),
		});

		await expect(adapter.findByCityCodes(["01001"])).rejects.toThrow(/medecins|médecins/u);
	});
});
