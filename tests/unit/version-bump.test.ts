import { describe, expect, it } from "vitest";
import {
  bumpFromTitle,
  checkPullRequest,
  nextVersions,
  suggestBump,
} from "../../scripts/version-bump.mjs";

describe("bumpFromTitle", () => {
  it("maps the title to the bump release-please makes", () => {
    expect(bumpFromTitle("feat(cv): add education")).toBe("minor");
    expect(bumpFromTitle("feat!: redesign the site")).toBe("major");
    expect(bumpFromTitle("fix(i18n)!: rename /en/work")).toBe("major");
    expect(bumpFromTitle("docs: explain releases")).toBe("patch");
    expect(bumpFromTitle("ci: pin actions")).toBe("patch");
    expect(bumpFromTitle("chore(deps): bump astro")).toBe("none");
    expect(bumpFromTitle("Not conventional")).toBeNull();
  });
});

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

describe("nextVersions", () => {
  it("raises each part", () => {
    expect(nextVersions("0.11.0")).toEqual({ major: "1.0.0", minor: "0.12.0", patch: "0.11.1" });
  });
});

describe("checkPullRequest", () => {
  const pr = {
    title: "docs: x",
    body: "Version: patch (suggested: patch, chosen by Levi)",
    branch: "docs/x",
  };

  it("passes when the choice matches the title", () => {
    expect(checkPullRequest(pr)).toEqual([]);
    expect(
      checkPullRequest({ ...pr, title: "feat: x", body: "Version: minor (chosen by Levi)" }),
    ).toEqual([]);
  });

  it("fails without a Version line or when it doesn't match", () => {
    expect(checkPullRequest({ ...pr, body: "" })).toHaveLength(1);
    expect(checkPullRequest({ ...pr, body: "Version: minor (chosen by Levi)" })).toHaveLength(1);
  });

  it("requires Release-As for other, and other for Release-As", () => {
    expect(checkPullRequest({ ...pr, body: "Version: other (chosen by Levi)" })).toHaveLength(1);
    expect(
      checkPullRequest({ ...pr, body: "Version: other (chosen by Levi)\nRelease-As: 1.0.0" }),
    ).toEqual([]);
    expect(
      checkPullRequest({ ...pr, body: "Version: patch (chosen by Levi)\nRelease-As: 1.0.0" }),
    ).toHaveLength(1);
  });

  it("allows other without Release-As only for a chore title (no raise)", () => {
    expect(
      checkPullRequest({ ...pr, title: "chore: tidy", body: "Version: other (chosen by Levi)" }),
    ).toEqual([]);
    expect(
      checkPullRequest({ ...pr, title: "chore: tidy", body: "Version: patch (chosen by Levi)" }),
    ).toHaveLength(1);
  });

  it("requires the person who chose the bump", () => {
    expect(checkPullRequest({ ...pr, body: "Version: patch (suggested: patch)" })).toHaveLength(1);
    expect(checkPullRequest({ ...pr, body: "Version: patch (chosen by Levi)" })).toEqual([]);
  });

  it("skips Dependabot and Release PRs", () => {
    expect(checkPullRequest({ ...pr, body: "", branch: "dependabot/npm_and_yarn/x" })).toEqual([]);
    expect(checkPullRequest({ ...pr, body: "", branch: "release-please--branches--main" })).toEqual(
      [],
    );
  });
});
