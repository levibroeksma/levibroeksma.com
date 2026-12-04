import { describe, expect, it } from "vitest";
import { cookieLocale, rootLocale, rootRedirect } from "@worker/redirect";

describe("cookieLocale", () => {
  it("reads a valid lang cookie", () => {
    expect(cookieLocale("theme=dark; lang=en")).toBe("en");
  });

  it("ignores a missing or unknown lang cookie", () => {
    expect(cookieLocale(null)).toBeUndefined();
    expect(cookieLocale("lang=de")).toBeUndefined();
  });
});

describe("rootLocale", () => {
  it("prefers the cookie over the country", () => {
    expect(rootLocale("lang=nl", "US")).toBe("nl");
    expect(rootLocale("lang=en", "NL")).toBe("en");
  });

  it("sends the Netherlands, Belgium and unknown countries to Dutch", () => {
    expect(rootLocale(null, "NL")).toBe("nl");
    expect(rootLocale(null, "BE")).toBe("nl");
    expect(rootLocale(null, undefined)).toBe("nl");
  });

  it("sends other countries to English", () => {
    expect(rootLocale(null, "DE")).toBe("en");
  });
});

describe("rootRedirect", () => {
  it("redirects to the locale home page and is not cached", () => {
    const response = rootRedirect(new Request("https://example.workers.dev/"), "US");
    expect(response.status).toBe(302);
    expect(response.headers.get("Location")).toBe("https://example.workers.dev/en/");
    expect(response.headers.get("Cache-Control")).toBe("private, no-store");
  });
});
