const integerFormat = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 });
const decimalFormat = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 });

const euroFormat = new Intl.NumberFormat("fr-FR", {
	currency: "EUR",
	maximumFractionDigits: 0,
	style: "currency",
});

export const formatInteger = (value: number) => {
	return integerFormat.format(value);
};

export const formatEuros = (value: number) => {
	return euroFormat.format(value);
};

export const formatPercent = (value: number) => {
	return `${decimalFormat.format(value)} %`;
};

const dateFormat = new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeZone: "UTC" });

/**
 * Formats an ISO date (`YYYY-MM-DD`) in French.
 *
 * @param isoDate - The ISO date.
 * @returns The formatted date.
 */
export const formatDate = (isoDate: string) => {
	return dateFormat.format(new Date(isoDate));
};

export const formatOptional = (
	value: number | undefined,
	format: (value: number) => string,
): string | undefined => {
	return value === undefined ? undefined : format(value);
};

export const yearHint = (year: number | undefined) => {
	return year === undefined ? undefined : `Données ${year}`;
};

export const formatArea = (value: number) => {
	return `${decimalFormat.format(value)} km²`;
};

const OPTIONAL_TRAILING_SLASH = /\/?$/u;
const LEADING_SLASH = /^\//u;

/**
 * Joins the site base URL (e.g. `/ma-future-commune/`) with a relative path.
 *
 * @param baseUrl - The site base URL, with or without trailing slash.
 * @param path - The path relative to the site root.
 * @returns The absolute path.
 */
export const toHref = (baseUrl: string, path = "") => {
	return `${baseUrl.replace(OPTIONAL_TRAILING_SLASH, "/")}${path.replace(LEADING_SLASH, "")}`;
};

export const getCityHref = (baseUrl: string, slug: string) => {
	return toHref(baseUrl, `ville/${slug}/`);
};

export const getDepartmentAnchor = (departmentCode: string) => {
	return `departement-${departmentCode.toLowerCase()}`;
};
