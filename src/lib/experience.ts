import type { Locale } from "@i18n";

/**
 * Whole years of experience shown on the site: the current year minus the
 * start year, minus one for the year in progress.
 */
export function yearsOfExperience(startYear: number, now: Date = new Date()): number {
  return Math.max(0, now.getFullYear() - startYear - 1);
}

const numberWords = {
  nl: [
    "nul",
    "een",
    "twee",
    "drie",
    "vier",
    "vijf",
    "zes",
    "zeven",
    "acht",
    "negen",
    "tien",
    "elf",
    "twaalf",
    "dertien",
    "veertien",
    "vijftien",
    "zestien",
    "zeventien",
    "achttien",
    "negentien",
    "twintig",
  ],
  en: [
    "zero",
    "one",
    "two",
    "three",
    "four",
    "five",
    "six",
    "seven",
    "eight",
    "nine",
    "ten",
    "eleven",
    "twelve",
    "thirteen",
    "fourteen",
    "fifteen",
    "sixteen",
    "seventeen",
    "eighteen",
    "nineteen",
    "twenty",
  ],
} as const;

/** Writes a number in words, as in running text. Numbers above twenty stay in digits. */
export function numberInWords(locale: Locale, value: number): string {
  return numberWords[locale][value] ?? String(value);
}
