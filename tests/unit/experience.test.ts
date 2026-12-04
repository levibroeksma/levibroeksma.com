import { describe, expect, it } from "vitest";
import { numberInWords, yearsOfExperience } from "@lib/experience";

describe("yearsOfExperience", () => {
  it("gives 7 in 2026 for a 2018 start", () => {
    expect(yearsOfExperience(2018, new Date("2026-12-04"))).toBe(7);
  });

  it("goes up on 1 January", () => {
    expect(yearsOfExperience(2018, new Date("2026-12-31T12:00:00"))).toBe(7);
    expect(yearsOfExperience(2018, new Date("2027-01-01T12:00:00"))).toBe(8);
  });

  it("never goes below zero", () => {
    expect(yearsOfExperience(2026, new Date("2026-06-01"))).toBe(0);
  });
});

describe("numberInWords", () => {
  it("writes small numbers in words in each language", () => {
    expect(numberInWords("nl", 7)).toBe("zeven");
    expect(numberInWords("en", 7)).toBe("seven");
    expect(numberInWords("nl", 20)).toBe("twintig");
  });

  it("keeps larger numbers in digits", () => {
    expect(numberInWords("en", 21)).toBe("21");
  });
});
