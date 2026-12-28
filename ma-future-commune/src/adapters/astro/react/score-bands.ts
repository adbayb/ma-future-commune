import type { BadgeProps } from "@adbayb/design-system";

/*
 * Bands follow the position among the covered communes, not an absolute grade: scores are
 * stretched so that a typical commune lands around 86, hence the high thresholds. The label
 * repeats the colour so that it never carries the meaning alone.
 */
export const SCORE_BANDS = [
	{ label: "Très favorable", minimum: 90, variant: "success" },
	{ label: "Favorable", minimum: 80, variant: "success" },
	{ label: "Moyen", minimum: 65, variant: "warning" },
	{ label: "Peu favorable", minimum: 0, variant: "danger" },
] as const satisfies readonly {
	label: string;
	minimum: number;
	variant: NonNullable<BadgeProps["variant"]>;
}[];
