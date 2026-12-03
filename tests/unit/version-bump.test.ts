import { describe, expect, it } from "vitest";
import {
  checkPullRequest,
  compareVersions,
  nextVersions,
  suggestBump,
  targetVersion,
} from "../../scripts/version-bump.mjs";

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

describe("checkPullRequest", () => {
  const pr = {
    body: "Version: patch (suggested: patch, chosen by Levi)",
    branch: "docs/x",
    baseVersion: "0.11.2",
    headVersion: "0.11.3",
  };

  it("passes when package.json matches the choice on top of main", () => {
    expect(checkPullRequest(pr)).toEqual([]);
    expect(
      checkPullRequest({ ...pr, body: "Version: minor (chosen by Levi)", headVersion: "0.12.0" }),
    ).toEqual([]);
  });

  it("fails when the version wasn't raised, or raised from an old main", () => {
    expect(checkPullRequest({ ...pr, headVersion: "0.11.2" })).toHaveLength(1);
    expect(checkPullRequest({ ...pr, baseVersion: "0.11.3" })).toHaveLength(1);
  });

  it("requires a Version line that says who chose", () => {
    expect(checkPullRequest({ ...pr, body: "" })).toHaveLength(1);
    expect(checkPullRequest({ ...pr, body: "Version: patch (suggested: patch)" })).toHaveLength(1);
  });

  it("handles other: an exact version or no raise", () => {
    expect(
      checkPullRequest({
        ...pr,
        body: "Version: other: 1.0.0 (chosen by Levi)",
        headVersion: "1.0.0",
      }),
    ).toEqual([]);
    expect(
      checkPullRequest({
        ...pr,
        body: "Version: other: no raise (chosen by Levi)",
        headVersion: "0.11.2",
      }),
    ).toEqual([]);
    expect(checkPullRequest({ ...pr, body: "Version: other (chosen by Levi)" })).toHaveLength(1);
  });

  it("lets Dependabot through only without a version change", () => {
    const bot = { ...pr, body: "", branch: "dependabot/npm_and_yarn/x" };
    expect(checkPullRequest({ ...bot, headVersion: "0.11.2" })).toEqual([]);
    expect(checkPullRequest(bot)).toHaveLength(1);
  });
});
