import { describe, expect, it } from "vitest";
import en from "../../src/i18n/en";
import {
  isLocale,
  localizedPath,
  locales,
  otherLocale,
  pathWithoutLocale,
  useTranslations,
} from "../../src/i18n";
import nl from "../../src/i18n/nl";

describe("UI strings", () => {
  it("has the same keys in every language", () => {
    expect(Object.keys(en).sort()).toEqual(Object.keys(nl).sort());
  });

  it("has no empty strings", () => {
    for (const strings of [nl, en]) {
      for (const [key, value] of Object.entries(strings)) {
        expect(value.trim(), key).not.toBe("");
      }
    }
  });

  it("looks up strings per locale", () => {
    expect(useTranslations("nl")("notFound.title")).toBe(nl["notFound.title"]);
    expect(useTranslations("en")("notFound.title")).toBe(en["notFound.title"]);
  });
});

describe("locales", () => {
  it("recognises supported locales only", () => {
    expect(locales.every(isLocale)).toBe(true);
    expect(isLocale("de")).toBe(false);
    expect(isLocale(undefined)).toBe(false);
  });

  it("switches between nl and en", () => {
    expect(otherLocale("nl")).toBe("en");
    expect(otherLocale("en")).toBe("nl");
  });
});

describe("localizedPath", () => {
  it.each([
    ["nl", undefined, "/nl/"],
    ["en", "/", "/en/"],
    ["nl", "/cv/", "/nl/cv/"],
    ["en", "cv", "/en/cv/"],
    ["en", "/projects/site", "/en/projects/site/"],
  ] as const)("localizedPath(%s, %s) is %s", (locale, path, expected) => {
    expect(localizedPath(locale, path)).toBe(expected);
  });
});

describe("pathWithoutLocale", () => {
  it.each([
    ["/nl/", "/"],
    ["/en/cv/", "/cv/"],
    ["/nl", "/"],
    ["/de/cv/", "/de/cv/"],
    ["/", "/"],
  ])("pathWithoutLocale(%s) is %s", (input, expected) => {
    expect(pathWithoutLocale(input)).toBe(expected);
  });
});
