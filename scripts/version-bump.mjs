#!/usr/bin/env node
// @ts-check
/**
 * Version bumps per pull request (ADR 0014). The PR itself raises the
 * version in package.json, by the bump the person chose; merging it into main
 * releases that version (.github/workflows/release.yml).
 *
 *   node scripts/version-bump.mjs suggest [base]        suggest a bump from the branch
 *   node scripts/version-bump.mjs apply <choice> [base]  set package.json for the choice
 *   node scripts/version-bump.mjs check                  check a PR (BODY, BRANCH, BASE_VERSION, HEAD_VERSION env)
 *
 * <choice> is major, minor, patch, an exact x.y.z, or none (no raise).
 * Versions are always computed from the base branch's package.json, so
 * re-running apply after merging main in gives the right version again.
 */
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

/** @typedef {"major" | "minor" | "patch"} Bump */

const semver = /^\d+\.\d+\.\d+$/;
const versionLinePattern =
  /^Version:\s*(major|minor|patch|other)(?::\s*(no raise|\d+\.\d+\.\d+))?\b[^\n]*$/im;
const chosenByPattern = /\bchosen by\s+\S/i;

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
 * Compares two x.y.z versions.
 * @param {string} left
 * @param {string} right
 */
export function compareVersions(left, right) {
  const pa = left.split(".").map(Number);
  const pb = right.split(".").map(Number);
  for (let i = 0; i < 3; i++) {
    const diff = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (diff) return Math.sign(diff);
  }
  return 0;
}

/**
 * The version a choice gives on top of the base version.
 * @param {string} base
 * @param {string} choice major | minor | patch | none | x.y.z
 */
export function targetVersion(base, choice) {
  if (choice === "major" || choice === "minor" || choice === "patch") {
    return nextVersions(base)[choice];
  }
  if (choice === "none") return base;
  if (semver.test(choice) && compareVersions(choice, base) > 0) return choice;
  throw new Error(`"${choice}" must be major, minor, patch, none, or a version above ${base}.`);
}

/**
 * Checks a PR: its Version line names who chose the bump, and package.json
 * on the branch is exactly the version that choice gives on top of the base.
 * Returns the problems; an empty list means it passes.
 * @param {{ body: string, branch: string, baseVersion: string, headVersion: string }} pr
 * @returns {string[]}
 */
export function checkPullRequest({ body, branch, baseVersion, headVersion }) {
  if (/^dependabot\//.test(branch)) {
    return headVersion === baseVersion
      ? []
      : ["Dependabot PRs don't change the version; they ship with the next release."];
  }

  const line = versionLinePattern.exec(body);
  const chosen = line?.[1]?.toLowerCase();
  if (!line || !chosen) {
    return [
      'Add a "Version: <major | minor | patch | other: x.y.z | other: no raise> (suggested: <bump>, chosen by <name>)" line to the PR body (see .github/pull_request_template.md).',
    ];
  }
  if (!chosenByPattern.test(line[0])) {
    return [
      'The Version line must say who chose the bump: "(suggested: <bump>, chosen by <name>)". Ask the person before opening the PR; an agent never chooses for them (.claude/skills/version-bump).',
    ];
  }

  let choice = chosen;
  if (chosen === "other") {
    const detail = line[2]?.toLowerCase();
    if (!detail) {
      return ['"Version: other" needs the follow-up answer: "other: x.y.z" or "other: no raise".'];
    }
    choice = detail === "no raise" ? "none" : detail;
  }

  let expected;
  try {
    expected = targetVersion(baseVersion, choice);
  } catch (error) {
    return [/** @type {Error} */ (error).message];
  }
  if (headVersion !== expected) {
    return [
      `package.json is ${headVersion}, but "${line[0].trim()}" on top of main's ${baseVersion} gives ${expected}. Merge main into the branch and run \`pnpm bump ${choice}\`.`,
    ];
  }
  return [];
}

/** @param {string[]} args */
function git(...args) {
  return execFileSync("git", args, { encoding: "utf8" }).trim();
}

/** @param {string} base */
function baseVersion(base) {
  return /** @type {string} */ (JSON.parse(git("show", `${base}:package.json`)).version);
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
  const version = baseVersion(base);
  const next = nextVersions(version);
  console.log(`Suggested: ${bump} (${reason})`);
  console.log(
    `main is ${version}: major ${next.major}, minor ${next.minor}, patch ${next.patch}, other: an exact version, or no raise`,
  );
}

/**
 * @param {string} choice
 * @param {string} base
 */
function apply(choice, base) {
  const version = targetVersion(baseVersion(base), choice);
  const path = new URL("../package.json", import.meta.url);
  const text = readFileSync(path, "utf8");
  writeFileSync(path, text.replace(/"version":\s*"[^"]*"/, `"version": "${version}"`));
  console.log(`package.json version set to ${version}. Commit it on this branch.`);
}

function check() {
  const problems = checkPullRequest({
    body: process.env["BODY"] ?? "",
    branch: process.env["BRANCH"] ?? "",
    baseVersion: process.env["BASE_VERSION"] ?? "",
    headVersion: process.env["HEAD_VERSION"] ?? "",
  });
  for (const problem of problems) console.log(`::error::${problem}`);
  if (problems.length) process.exit(1);
  console.log("The version matches the chosen bump.");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [command = "suggest", arg = "", base = "origin/main"] = process.argv.slice(2);
  if (command === "check") check();
  else if (command === "apply") apply(arg, base);
  else suggest(arg || base);
}
