import { describe, expect, it } from "vitest";
import { formatRoleDate } from "@lib/dates";

describe("formatRoleDate", () => {
  it("writes a month and year in the page language", () => {
    expect(formatRoleDate("nl", "2026-08")).toEqual({
      label: "aug 2026",
      datetime: "2026-08",
      year: 2026,
    });
    expect(formatRoleDate("en", "2021-03").label).toBe("Mar 2021");
  });

  it("keeps a year without a month as the year only", () => {
    expect(formatRoleDate("nl", "2018")).toEqual({ label: "2018", datetime: "2018", year: 2018 });
  });
});
