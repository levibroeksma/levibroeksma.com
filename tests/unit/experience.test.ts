import { describe, expect, it } from "vitest";
import { yearsOfExperience } from "../../src/lib/experience";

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
