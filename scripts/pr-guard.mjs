#!/usr/bin/env node
// @ts-check
/**
 * Claude Code PreToolUse hook (.claude/settings.json). PRs target acceptance
 * (ADR 0019). A promotion PR from acceptance to main is blocked until its
 * body has a Version line that says who chose the bump:
 *
 *   Version: patch (suggested: patch, chosen by Levi)
 *
 * The person must be asked first; see .claude/skills/version-bump/SKILL.md.
 * Exit code 2 blocks the tool call and shows the message to Claude.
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
 * The value of a PR field (base or head) a command or body file passes.
 * @param {string} text
 * @param {"base" | "head"} field
 */
export function fieldOf(text, field) {
  const flag = field === "base" ? "(?:--base|-B)" : "(?:--head|-H)";
  const patterns = [
    new RegExp(`${flag}[=\\s]+["']?([\\w./-]+)`),
    new RegExp(`(?:-f|-F|--field|--raw-field)\\s+["']?${field}=([\\w./-]+)`),
    new RegExp(`"${field}"\\s*:\\s*"([\\w./-]+)"`),
  ];
  for (const pattern of patterns) {
    const match = pattern.exec(text);
    if (match?.[1]) return match[1];
  }
  return undefined;
}

/**
 * @param {{ tool_name?: string, tool_input?: Record<string, unknown>, cwd?: string }} event
 * @returns {string | null} the reason to block, or null to allow
 */
export function guard(event) {
  const input = event.tool_input ?? {};
  let body;
  let base;
  let head;
  if (event.tool_name === "Bash") {
    const command = String(input["command"] ?? "");
    if (!createsPullRequest(command)) return null;
    body = bodyOf(command, event.cwd ?? process.cwd());
    base = fieldOf(body, "base");
    head = fieldOf(body, "head");
  } else if (/create_pull_request$/.test(event.tool_name ?? "")) {
    body = String(input["body"] ?? "");
    base = input["base"] === undefined ? undefined : String(input["base"]);
    head = input["head"] === undefined ? undefined : String(input["head"]);
  } else {
    return null;
  }
  if (!base) {
    return "Blocked: name the PR's base branch explicitly: `acceptance` for every change, `main` only for a promotion of acceptance (ADR 0019).";
  }
  if (base === "acceptance") return null;
  if (base !== "main") return `Blocked: PRs target \`acceptance\`, not \`${base}\` (ADR 0019).`;
  if (head !== undefined && head.replace(/^[\w-]+:/, "") !== "acceptance") {
    return "Blocked: only `acceptance` is merged into `main`. Open this PR against `acceptance` (ADR 0019).";
  }
  if (chosenLine.test(body)) return null;
  return [
    "Blocked: a promotion to main needs the person's version-bump choice first (ADR 0019).",
    "Follow .claude/skills/version-bump/SKILL.md: run `pnpm release:suggest`, ask the person major, minor, patch or other",
    "with the suggestion marked as recommended, wait for their answer, then write the body with",
    "`pnpm release:body <choice> <their name>`. It starts with:",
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
