import en from "./en";
import nl from "./nl";
import type { UiKey, UiStrings } from "./types";

export type { UiKey, UiStrings };

/** Supported locales. Must match `i18n.locales` in astro.config.mjs. */
export const locales = ["nl", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "nl";

const strings: Record<Locale, UiStrings> = { nl, en };

/** Language names in their own language, for `hreflang` and the switcher. */
export const localeNames: Record<Locale, string> = {
  nl: "Nederlands",
  en: "English",
};

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (locales as readonly string[]).includes(value);
}

/** Returns a lookup function for the UI strings of one locale. */
export function useTranslations(locale: Locale): (key: UiKey) => string {
  return (key) => strings[locale][key];
}

/** The other locale. With two languages this is what the switcher links to. */
export function otherLocale(locale: Locale): Locale {
  return locale === "nl" ? "en" : "nl";
}

/**
 * Builds the URL path for a page in a locale. `path` is the page path without
 * the locale prefix, such as `/` or `/cv/`. Paths always end with a slash.
 */
export function localizedPath(locale: Locale, path = "/"): string {
  const trimmed = path.replace(/^\/+|\/+$/g, "");
  return trimmed === "" ? `/${locale}/` : `/${locale}/${trimmed}/`;
}

/** Strips the locale prefix from a URL path: `/en/cv/` becomes `/cv/`. */
export function pathWithoutLocale(pathname: string): string {
  const [, first, ...rest] = pathname.split("/");
  if (!isLocale(first)) return pathname;
  const remainder = rest.join("/");
  return remainder === "" ? "/" : `/${remainder}`;
}
