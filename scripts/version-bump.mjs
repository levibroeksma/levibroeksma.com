#!/usr/bin/env node
// @ts-check
/**
 * Version bumps per pull request (ADR 0013). Every merged PR raises the
 * version, and the PR author chooses how: major, minor, patch or other.
 *
 *   node scripts/version-bump.mjs suggest [base]   suggest a bump from the branch
 *   node scripts/version-bump.mjs check            check a PR (TITLE, BODY, BRANCH env)
 *
 * The PR title carries the choice to release-please: `!` is major, `feat` is
 * minor, any other type is patch. "Other" is either an exact version
 * (`Release-As: x.y.z`) or no raise (`chore`, hidden from the changelog).
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

/** @typedef {"major" | "minor" | "patch"} Bump */
/** @typedef {Bump | "other"} Choice */
/** @typedef {Bump | "none"} TitleBump */

export const choices = /** @type {const} */ (["major", "minor", "patch", "other"]);

const titlePattern = /^(?<type>[a-z]+)(?:\([^)]*\))?(?<breaking>!)?: /;
const releaseAsPattern = /^Release-As:\s*(\d+\.\d+\.\d+)\s*$/im;
const versionLinePattern = /^Version:\s*(major|minor|patch|other)\b.*$/im;
const chosenByPattern = /\bchosen by\s+\S/i;

/**
 * The bump release-please derives from a squash-commit title.
 * @param {string} title
 * @returns {TitleBump | null} null when the title isn't a Conventional Commit
 */
export function bumpFromTitle(title) {
  const match = titlePattern.exec(title);
  if (!match?.groups) return null;
  if (match.groups["breaking"]) return "major";
  if (match.groups["type"] === "feat") return "minor";
  return match.groups["type"] === "chore" ? "none" : "patch";
}

/**
 * Suggests a bump from a branch's commits and changed files.
 * @param {{ commits: string[], files: { status: string, path: string }[] }} branch
 *   commits: full messages; files: `git diff --name-status` entries
 * @returns {{ bump: Bump, reason: string }}
 */
export function suggestBump({ commits, files }) {
  const breaking = commits.find(
    (c) => /^[a-z]+(\([^)]*\))?!:/.test(c) || /^BREAKING[ -]CHANGE:/m.test(c),
  );
  if (breaking) return { bump: "major", reason: `breaking commit: "${breaking.split("\n")[0]}"` };

  const removedPage = files.find((f) => /^[DR]/.test(f.status) && f.path.startsWith("src/pages/"));
  if (removedPage)
    return {
      bump: "major",
      reason: `page removed or moved, so URLs may break: ${removedPage.path}`,
    };

  const feat = commits.find((c) => /^feat(\([^)]*\))?:/.test(c));
  if (feat) return { bump: "minor", reason: `feature commit: "${feat.split("\n")[0]}"` };

  const added = files.find(
    (f) => f.status.startsWith("A") && /^src\/(pages|content|components)\//.test(f.path),
  );
  if (added) return { bump: "minor", reason: `new page, content or component: ${added.path}` };

  return {
    bump: "patch",
    reason: "no new pages, content, components or features; fixes, docs or tooling only",
  };
}

/**
 * @param {string} version x.y.z
 * @returns {Record<Bump, string>}
 */
export function nextVersions(version) {
  const [major = 0, minor = 0, patch = 0] = version.split(".").map(Number);
  return {
    major: `${major + 1}.0.0`,
    minor: `${major}.${minor + 1}.0`,
    patch: `${major}.${minor}.${patch + 1}`,
  };
}

/**
 * Checks that a PR's `Version:` line matches what its title and body give
 * release-please. Returns the problems; an empty list means it passes.
 * @param {{ title: string, body: string, branch: string }} pr
 * @returns {string[]}
 */
export function checkPullRequest({ title, body, branch }) {
  if (/^(dependabot\/|release-please--)/.test(branch)) return [];

  const line = versionLinePattern.exec(body);
  const chosen = line?.[1]?.toLowerCase();
  if (!line || !chosen) {
    return [
      'Add a "Version: <major | minor | patch | other> (suggested: <bump>, chosen by <name>)" line to the PR body (see .github/pull_request_template.md).',
    ];
  }
  if (!chosenByPattern.test(line[0])) {
    return [
      'The Version line must say who chose the bump: "(suggested: <bump>, chosen by <name>)". Ask the person before opening the PR; an agent never chooses for them (.claude/skills/version-bump).',
    ];
  }

  const releaseAs = releaseAsPattern.exec(body)?.[1];
  const fromTitle = bumpFromTitle(title);
  if (chosen === "other") {
    if (releaseAs || fromTitle === "none") return [];
    return [
      '"Version: other" needs a "Release-As: x.y.z" line for an exact version, or a chore title for no raise.',
    ];
  }
  if (releaseAs)
    return [
      `"Release-As: ${releaseAs}" sets an exact version, so the Version line must be "other".`,
    ];

  if (fromTitle && fromTitle !== chosen) {
    const fix = {
      major: "add ! after the type",
      minor: "use the feat type",
      patch: "use a type other than feat or chore, without !",
    }[/** @type {Bump} */ (chosen)];
    return [
      `Version is "${chosen}", but the title gives ${fromTitle === "none" ? "no raise" : fromTitle}. To release a ${chosen}, ${fix}.`,
    ];
  }
  return [];
}

/** @param {string[]} args */
function git(...args) {
  return execFileSync("git", args, { encoding: "utf8" }).trim();
}

function currentVersion() {
  const manifest = JSON.parse(
    readFileSync(new URL("../.release-please-manifest.json", import.meta.url), "utf8"),
  );
  return /** @type {string} */ (manifest["."]);
}

/** @param {string} base */
function suggest(base) {
  const range = `${git("merge-base", base, "HEAD")}..HEAD`;
  const log = git("log", "--format=%B%x00", range);
  const commits = log
    .split("\0")
    .map((c) => c.trim())
    .filter(Boolean);
  const files = git("diff", "--name-status", range)
    .split("\n")
    .filter(Boolean)
    .map((line) => {
      const [status = "", ...paths] = line.split("\t");
      return { status, path: paths[0] ?? "" };
    });

  const { bump, reason } = suggestBump({ commits, files });
  const version = currentVersion();
  const next = nextVersions(version);
  console.log(`Suggested: ${bump} (${reason})`);
  console.log(
    `Last release ${version}: major ${next.major}, minor ${next.minor}, patch ${next.patch}, other: an exact version, or no raise (chore)`,
  );
  console.log("If the Release PR is open, its version is the starting point instead.");
}

function check() {
  const problems = checkPullRequest({
    title: process.env["TITLE"] ?? "",
    body: process.env["BODY"] ?? "",
    branch: process.env["BRANCH"] ?? "",
  });
  for (const problem of problems) console.log(`::error::${problem}`);
  if (problems.length) process.exit(1);
  console.log("Version choice matches the title.");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [command = "suggest", base = "origin/main"] = process.argv.slice(2);
  if (command === "check") check();
  else suggest(base);
}
