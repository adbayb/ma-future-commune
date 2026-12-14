import { describe, expect, test, vi } from "vitest";
import { PresidentialElection } from "../../hexagon/domain/presidential-election";
import { MinistereInterieurPresidentialElectionAdapter } from "./ministere-interieur-presidential-election-adapter";

const HEADER =
	"Code du département;Libellé du département;Code de la commune;Libellé de la commune;Etat saisie;Inscrits;Abstentions;% Abs/Ins;Votants;% Vot/Ins;Blancs;% Blancs/Ins;% Blancs/Vot;Nuls;% Nuls/Ins;% Nuls/Vot;Exprimés;% Exp/Ins;% Exp/Vot";

const CANDIDATE_HEADER = "N°Panneau;Sexe;Nom;Prénom;Voix;% Voix/Ins;% Voix/Exp";

const ROUND_1 = [
	`${HEADER};${CANDIDATE_HEADER}`,
	"01;Ain;001;L'Abergement-Clémenciat;Complet;645;108;16,74;537;83,26;16;2,48;2,98;1;0,16;0,19;520;80,62;96,83;1;M;MÉLENCHON;Jean-Luc;66;10,23;12,69;3;M;MACRON;Emmanuel;150;23,26;28,85;5;F;LE PEN;Marine;100;15,5;19,2",
	"ZD;La Réunion;411;Saint-Denis;Complet;107461;47800;44,48;59661;55,52;1500;1,4;2,51;650;0,6;1,09;57511;53,5;96,39;1;M;MÉLENCHON;Jean-Luc;21581;20,1;37,53;3;M;MACRON;Emmanuel;12134;11,3;21,10",
	"ZZ;Français établis hors de France;001;Afghanistan;Complet;10;5;50;5;50;0;0;0;0;0;0;5;50;100;1;M;MACRON;Emmanuel;5;50;100;3;M;MÉLENCHON;Jean-Luc;0;0;0",
].join("\r\n");

const ROUND_2 = [
	`${HEADER};${CANDIDATE_HEADER}`,
	"01;Ain;001;L'Abergement-Clémenciat;Complet;643;146;22,71;497;77,29;42;6,53;8,45;5;0,78;1,01;450;69,98;90,54;1;M;MACRON;Emmanuel;237;36,86;52,67;2;F;LE PEN;Marine;213;33,13;47,33",
].join("\r\n");

/*
 * The files are served in Windows-1252, which matches the char codes of the characters used here.
 */
const encode = (text: string) => {
	return Uint8Array.from(text, (character) => {
		return character.codePointAt(0) ?? 0;
	});
};

describe(MinistereInterieurPresidentialElectionAdapter, () => {
	test("should merge both rounds by commune, with sorted candidates and overseas codes", async () => {
		const getBytes = vi
			.fn()
			.mockResolvedValueOnce(encode(ROUND_1))
			.mockResolvedValueOnce(encode(ROUND_2));

		const result = await new MinistereInterieurPresidentialElectionAdapter(
			getBytes,
		).findByCityCodes(["01001", "97411", "99999"]);

		expect(result.get("01001")).toStrictEqual(
			new PresidentialElection({
				rounds: [
					{
						blankOrNullShare: 3.2,
						candidates: [
							{ name: "Emmanuel MACRON", share: 28.8, votes: 150 },
							{ name: "Marine LE PEN", share: 19.2, votes: 100 },
							{ name: "Jean-Luc MÉLENCHON", share: 12.7, votes: 66 },
						],
						round: 1,
						turnout: 83.3,
					},
					{
						blankOrNullShare: 9.5,
						candidates: [
							{ name: "Emmanuel MACRON", share: 52.7, votes: 237 },
							{ name: "Marine LE PEN", share: 47.3, votes: 213 },
						],
						round: 2,
						turnout: 77.3,
					},
				],
				year: 2022,
			}),
		);

		// No second-round row: the commune is omitted rather than half filled.
		expect(result.has("97411")).toBe(false);
		expect(result.has("99999")).toBe(false);
	});
});
