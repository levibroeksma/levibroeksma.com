import { defaultLocale, isLocale, localizedPath, type Locale } from "@i18n";

const dutchCountries = new Set(["NL", "BE"]);

/** Reads the `lang` cookie from a `Cookie` header. */
export function cookieLocale(cookieHeader: string | null): Locale | undefined {
  if (!cookieHeader) return undefined;
  for (const part of cookieHeader.split(";")) {
    const [name, value] = part.trim().split("=");
    if (name === "lang" && isLocale(value)) return value;
  }
  return undefined;
}

/** Picks the locale for `/`: the `lang` cookie first, then the visitor's country. */
export function rootLocale(cookieHeader: string | null, country: string | undefined): Locale {
  const fromCookie = cookieLocale(cookieHeader);
  if (fromCookie) return fromCookie;
  if (!country || dutchCountries.has(country.toUpperCase())) return defaultLocale;
  return "en";
}

/** Builds the redirect response for `/`. */
export function rootRedirect(request: Request, country: string | undefined): Response {
  const locale = rootLocale(request.headers.get("Cookie"), country);
  const target = new URL(localizedPath(locale), request.url);
  return new Response(null, {
    status: 302,
    headers: {
      Location: target.toString(),
      "Cache-Control": "private, no-store",
      Vary: "Cookie",
    },
  });
}
