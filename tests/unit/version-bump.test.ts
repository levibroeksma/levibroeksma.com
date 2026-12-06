import { describe, expect, it } from "vitest";
import {
  checkPullRequest,
  compareVersions,
  nextVersions,
  parseVersionLine,
  releaseVersion,
  suggestBump,
  targetVersion,
} from "@scripts/version-bump.mjs";

describe("suggestBump", () => {
  it("suggests major for breaking commits or removed pages", () => {
    expect(suggestBump({ commits: ["feat!: new urls"], files: [] }).bump).toBe("major");
    expect(suggestBump({ commits: ["fix: x\n\nBREAKING CHANGE: y"], files: [] }).bump).toBe(
      "major",
    );
    expect(
      suggestBump({
        commits: ["fix: x"],
        files: [{ status: "D", path: "src/pages/[locale]/work.astro" }],
      }).bump,
    ).toBe("major");
  });

  it("suggests minor for features and new pages, content or components", () => {
    expect(suggestBump({ commits: ["feat(cv): add"], files: [] }).bump).toBe("minor");
    expect(
      suggestBump({
        commits: ["docs: x"],
        files: [{ status: "A", path: "src/components/Hero.astro" }],
      }).bump,
    ).toBe("minor");
  });

  it("suggests patch otherwise", () => {
    const result = suggestBump({
      commits: ["docs: x"],
      files: [{ status: "M", path: "docs/goals.md" }],
    });
    expect(result.bump).toBe("patch");
  });
});

describe("versions", () => {
  it("raises each part", () => {
    expect(nextVersions("0.11.2")).toEqual({ major: "1.0.0", minor: "0.12.0", patch: "0.11.3" });
  });

  it("compares", () => {
    expect(compareVersions("0.12.0", "0.11.9")).toBe(1);
    expect(compareVersions("0.11.2", "0.11.2")).toBe(0);
    expect(compareVersions("0.9.0", "0.10.0")).toBe(-1);
  });

  it("gives the target version for a choice", () => {
    expect(targetVersion("0.11.2", "minor")).toBe("0.12.0");
    expect(targetVersion("0.11.2", "none")).toBe("0.11.2");
    expect(targetVersion("0.11.2", "1.0.0")).toBe("1.0.0");
    expect(() => targetVersion("0.11.2", "0.11.1")).toThrow();
    expect(() => targetVersion("0.11.2", "huge")).toThrow();
  });
});

describe("parseVersionLine", () => {
  it("reads the choice", () => {
    expect(parseVersionLine("Version: minor (suggested: patch, chosen by Levi)")).toMatchObject({
      choice: "minor",
    });
    expect(parseVersionLine("Version: other: 1.0.0 (chosen by Levi)")).toMatchObject({
      choice: "1.0.0",
    });
    expect(parseVersionLine("Version: other: no raise (chosen by Levi)")).toMatchObject({
      choice: "none",
    });
  });

  it("requires a line that says who chose, and the other follow-up", () => {
    expect(parseVersionLine("")).toHaveProperty("problem");
    expect(parseVersionLine("Version: patch (suggested: patch)")).toHaveProperty("problem");
    expect(parseVersionLine("Version: other (chosen by Levi)")).toHaveProperty("problem");
  });
});

describe("checkPullRequest", () => {
  const promotion = {
    body: "Version: patch (suggested: patch, chosen by Levi)",
    base: "main",
    head: "acceptance",
    latestVersion: "0.13.3",
  };

  it("lets every PR into acceptance through without a Version line", () => {
    expect(checkPullRequest({ ...promotion, body: "", base: "acceptance", head: "fix/x" })).toEqual(
      [],
    );
    expect(
      checkPullRequest({ ...promotion, body: "", base: "acceptance", head: "renovate/npm-x" }),
    ).toEqual([]);
  });

  it("only lets acceptance into main", () => {
    expect(checkPullRequest(promotion)).toEqual([]);
    expect(checkPullRequest({ ...promotion, head: "fix/x" })).toHaveLength(1);
    expect(checkPullRequest({ ...promotion, base: "feat/y" })).toHaveLength(1);
  });

  it("requires the person's choice on a promotion", () => {
    expect(checkPullRequest({ ...promotion, body: "" })).toHaveLength(1);
    expect(
      checkPullRequest({ ...promotion, body: "Version: other: 0.13.0 (chosen by Levi)" }),
    ).toHaveLength(1);
  });
});

describe("releaseVersion", () => {
  it("raises the latest tag by the choice", () => {
    expect(releaseVersion("Version: minor (chosen by Levi)", "0.13.3")).toBe("0.14.0");
    expect(releaseVersion("Version: other: 1.0.0 (chosen by Levi)", "0.13.3")).toBe("1.0.0");
  });

  it("releases nothing for no raise", () => {
    expect(releaseVersion("Version: other: no raise (chosen by Levi)", "0.13.3")).toBeNull();
  });

  it("throws without a valid choice", () => {
    expect(() => releaseVersion("", "0.13.3")).toThrow();
  });
});
