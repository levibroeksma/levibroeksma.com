import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { createsPullRequest, guard } from "@scripts/pr-guard.mjs";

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
  const promote = "gh api repos/o/r/pulls -f title=x -f head=acceptance -f base=main";

  it("allows a PR into acceptance without a Version line", () => {
    const command = 'gh pr create --base acceptance --title "docs: x" --body "y"';
    expect(guard({ tool_name: "Bash", tool_input: { command } })).toBeNull();
  });

  it("asks for an explicit base", () => {
    const command = 'gh pr create --title "docs: x"';
    expect(guard({ tool_name: "Bash", tool_input: { command } })).toMatch(/base branch/);
  });

  it("blocks a PR into main from another branch than acceptance", () => {
    const command = `gh api repos/o/r/pulls -f head=fix/x -f base=main -f body='${chosen}'`;
    expect(guard({ tool_name: "Bash", tool_input: { command } })).toMatch(/only `acceptance`/);
  });

  it("blocks a promotion without the person's choice", () => {
    const command = `${promote} -f body='Version: patch'`;
    expect(guard({ tool_name: "Bash", tool_input: { command } })).toMatch(/version-bump choice/);
  });

  it("allows a promotion whose body file has the choice", () => {
    const dir = mkdtempSync(join(tmpdir(), "pr-guard-"));
    writeFileSync(join(dir, "body.md"), `${chosen}\n\n## Release notes\n`);
    const command = `${promote} -F body=@body.md`;
    expect(guard({ tool_name: "Bash", tool_input: { command }, cwd: dir })).toBeNull();
  });

  it("checks GitHub MCP PR creation too", () => {
    const input = { base: "main", head: "acceptance" };
    expect(
      guard({ tool_name: "mcp__github__create_pull_request", tool_input: { ...input, body: "" } }),
    ).toMatch(/Blocked/);
    expect(
      guard({
        tool_name: "mcp__github__create_pull_request",
        tool_input: { ...input, body: chosen },
      }),
    ).toBeNull();
    expect(
      guard({
        tool_name: "mcp__github__create_pull_request",
        tool_input: { base: "acceptance", head: "fix/x", body: "" },
      }),
    ).toBeNull();
  });

  it("ignores other tools", () => {
    expect(guard({ tool_name: "Bash", tool_input: { command: "pnpm test" } })).toBeNull();
    expect(guard({ tool_name: "Read", tool_input: {} })).toBeNull();
  });
});
