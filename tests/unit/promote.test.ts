import { describe, expect, it } from "vitest";
import { pullNumbers, repoOf, versionLine } from "@scripts/promote.mjs";

describe("pullNumbers", () => {
  it("takes squash-merge PR numbers, oldest first", () => {
    expect(pullNumbers(["fix: b (#42)", "chore: no pr", "feat: a (#40)"])).toEqual(["40", "42"]);
  });
});

describe("versionLine", () => {
  it("writes each choice", () => {
    expect(versionLine("minor", "patch", "Levi")).toBe(
      "Version: minor (suggested: patch, chosen by Levi)",
    );
    expect(versionLine("1.0.0", "major", "Levi")).toBe(
      "Version: other: 1.0.0 (suggested: major, chosen by Levi)",
    );
    expect(versionLine("none", "patch", "Levi")).toBe(
      "Version: other: no raise (suggested: patch, chosen by Levi)",
    );
  });
});

describe("repoOf", () => {
  it("reads HTTPS and SSH remotes", () => {
    expect(repoOf("https://github.com/o/r.git")).toBe("o/r");
    expect(repoOf("git@github.com:o/r.git")).toBe("o/r");
    expect(repoOf("https://github.com/o/r")).toBe("o/r");
  });
});
