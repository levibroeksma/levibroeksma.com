import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { createsPullRequest, guard } from "../../scripts/pr-guard.mjs";

const chosen = "Version: patch (suggested: patch, chosen by Levi)";

describe("createsPullRequest", () => {
  it("detects PR creation", () => {
    expect(createsPullRequest('gh pr create --title "docs: x"')).toBe(true);
    expect(createsPullRequest("gh api repos/o/r/pulls -f title=x -f head=a -f base=main")).toBe(
      true,
    );
  });

  it("ignores reading PRs and other commands", () => {
    expect(createsPullRequest("gh api repos/o/r/pulls/13 --jq .title")).toBe(false);
    expect(createsPullRequest("gh api -X GET repos/o/r/pulls -f state=all")).toBe(false);
    expect(createsPullRequest("gh api repos/o/r/pulls/13/files")).toBe(false);
    expect(createsPullRequest("git push -u origin docs/x")).toBe(false);
  });
});

describe("guard", () => {
  it("blocks a PR without the person's choice", () => {
    const event = {
      tool_name: "Bash",
      tool_input: { command: 'gh pr create --body "Version: patch"' },
    };
    expect(guard(event)).toMatch(/Blocked/);
  });

  it("allows a PR whose body file has the choice", () => {
    const dir = mkdtempSync(join(tmpdir(), "pr-guard-"));
    writeFileSync(join(dir, "body.md"), `${chosen}\n\n## What and why\n`);
    const command = "gh api repos/o/r/pulls -f title=x -F body=@body.md";
    expect(guard({ tool_name: "Bash", tool_input: { command }, cwd: dir })).toBeNull();
  });

  it("checks GitHub MCP PR creation too", () => {
    expect(
      guard({ tool_name: "mcp__github__create_pull_request", tool_input: { body: "" } }),
    ).toMatch(/Blocked/);
    expect(
      guard({ tool_name: "mcp__github__create_pull_request", tool_input: { body: chosen } }),
    ).toBeNull();
  });

  it("ignores other tools", () => {
    expect(guard({ tool_name: "Bash", tool_input: { command: "pnpm test" } })).toBeNull();
    expect(guard({ tool_name: "Read", tool_input: {} })).toBeNull();
  });
});
