#!/usr/bin/env node
// @ts-check
/**
 * Claude Code PreToolUse hook (.claude/settings.json). Blocks creating a pull
 * request until its body has a Version line that says who chose the bump:
 *
 *   Version: patch (suggested: patch, chosen by Levi)
 *
 * The person must be asked first; see .claude/skills/version-bump/SKILL.md and
 * ADR 0014. Exit code 2 blocks the tool call and shows the message to Claude.
 */
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const chosenLine = /\bVersion:\s*(major|minor|patch|other)\b[^\n]*\bchosen by\s+\S/i;

/**
 * Whether a shell command creates a pull request.
 * @param {string} command
 */
export function createsPullRequest(command) {
  if (/\bgh\s+pr\s+create\b/.test(command)) return true;
  // gh api repos/{owner}/{repo}/pulls -f title=... (POST is implied by fields)
  return (
    /\bgh\s+api\b[^|;&]*\/pulls(?:["'\s]|$)/.test(command) &&
    /(-f|-F|--field|--raw-field|--input)\b/.test(command) &&
    !/-X\s+GET\b/.test(command)
  );
}

/**
 * The PR body text a command passes, inline or from a file.
 * @param {string} command
 * @param {string} cwd
 */
export function bodyOf(command, cwd) {
  const files = [
    ...command.matchAll(/--body-file[=\s]+["']?([^"'\s]+)/g),
    ...command.matchAll(/-F\s+["']?body=@([^"'\s]+)/g),
    ...command.matchAll(/--input[=\s]+["']?([^"'\s]+)/g),
  ].map((m) => resolve(cwd, m[1] ?? ""));
  const fromFiles = files.filter((f) => existsSync(f)).map((f) => readFileSync(f, "utf8"));
  return [command, ...fromFiles].join("\n");
}

/**
 * @param {{ tool_name?: string, tool_input?: Record<string, unknown>, cwd?: string }} event
 * @returns {string | null} the reason to block, or null to allow
 */
export function guard(event) {
  const input = event.tool_input ?? {};
  let body;
  if (event.tool_name === "Bash") {
    const command = String(input["command"] ?? "");
    if (!createsPullRequest(command)) return null;
    body = bodyOf(command, event.cwd ?? process.cwd());
  } else if (/create_pull_request$/.test(event.tool_name ?? "")) {
    body = String(input["body"] ?? "");
  } else {
    return null;
  }
  if (chosenLine.test(body)) return null;
  return [
    "Blocked: every PR needs the person's version-bump choice first (ADR 0014).",
    "Follow .claude/skills/version-bump/SKILL.md: run `pnpm bump:suggest`, ask the person major, minor, patch or other",
    "with the suggestion marked as recommended, wait for their answer, run `pnpm bump <choice>`, commit it,",
    "then put this line in the PR body:",
    "Version: <choice> (suggested: <suggestion>, chosen by <their name>)",
  ].join("\n");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const reason = guard(JSON.parse(readFileSync(0, "utf8") || "{}"));
  if (reason) {
    console.error(reason);
    process.exit(2);
  }
}
