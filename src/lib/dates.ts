import type { Locale } from "@i18n";

/**
 * A date shown on a role.
 * @property label - Visible text, such as `aug 2026` or `2018`.
 * @property datetime - Machine-readable value for `<time>`, such as `2026-08`.
 * @property year - The year as a number.
 */
export interface RoleDate {
  label: string;
  datetime: string;
  year: number;
}

/** Formats a `YYYY` or `YYYY-MM` value as a short month and year in the page language. */
export function formatRoleDate(locale: Locale, value: string): RoleDate {
  const [year = "", month] = value.split("-");
  if (!month) return { label: year, datetime: year, year: Number(year) };
  const monthName = new Intl.DateTimeFormat(locale, { month: "short", timeZone: "UTC" })
    .format(new Date(Date.UTC(Number(year), Number(month) - 1, 1)))
    .replace(/\.$/, "");
  return { label: `${monthName} ${year}`, datetime: value, year: Number(year) };
}

/** Formats an ISO 8601 time as day, short month and year in the page language, such as `16 dec 2026`. */
export function formatDay(locale: Locale, value: string | Date): string {
  return new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Europe/Amsterdam",
  })
    .format(new Date(value))
    .replace(".", "");
}
