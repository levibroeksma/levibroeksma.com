#!/usr/bin/env node
// @ts-check
/**
 * Versions are chosen per release, on the promotion PR from acceptance to
 * main (ADR 0019). The git tag is the version: merging the promotion tags
 * the latest tag raised by the chosen bump (.github/workflows/release.yml).
 *
 *   node scripts/version-bump.mjs suggest [base] [head]  suggest a bump for what acceptance adds to main
 *   node scripts/version-bump.mjs check                  check a PR (BODY, BASE_REF, HEAD_REF, LATEST_VERSION env)
 *   node scripts/version-bump.mjs release                print the version a merged promotion releases (BODY, LATEST_VERSION env)
 */
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

/** @typedef {"major" | "minor" | "patch"} Bump */

export const productionBranch = "main";
export const acceptanceBranch = "acceptance";

const semver = /^\d+\.\d+\.\d+$/;
const versionLinePattern =
  /^Version:\s*(major|minor|patch|other)(?::\s*(no raise|\d+\.\d+\.\d+))?\b[^\n]*$/im;
const chosenByPattern = /\bchosen by\s+\S/i;

/**
 * Suggests a bump from the commits and changed files a release adds.
 * @param {{ commits: string[], files: { status: string, path: string }[] }} range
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
 * The version a choice gives on top of the latest released version.
 * @param {string} latest
 * @param {string} choice major | minor | patch | none | x.y.z
 */
export function targetVersion(latest, choice) {
  if (choice === "major" || choice === "minor" || choice === "patch") {
    return nextVersions(latest)[choice];
  }
  if (choice === "none") return latest;
  if (semver.test(choice) && compareVersions(choice, latest) > 0) return choice;
  throw new Error(`"${choice}" must be major, minor, patch, none, or a version above ${latest}.`);
}

/**
 * The bump a promotion body's Version line chose.
 * @param {string} body
 * @returns {{ choice: string, line: string } | { problem: string }}
 */
export function parseVersionLine(body) {
  const line = versionLinePattern.exec(body);
  const chosen = line?.[1]?.toLowerCase();
  if (!line || !chosen) {
    return {
      problem:
        'Add a "Version: <major | minor | patch | other: x.y.z | other: no raise> (suggested: <bump>, chosen by <name>)" line to the promotion PR body. `pnpm release:body` writes it.',
    };
  }
  if (!chosenByPattern.test(line[0])) {
    return {
      problem:
        'The Version line must say who chose the bump: "(suggested: <bump>, chosen by <name>)". Ask the person; an agent never chooses for them (.claude/skills/version-bump).',
    };
  }
  if (chosen !== "other") return { choice: chosen, line: line[0].trim() };
  const detail = line[2]?.toLowerCase();
  if (!detail) {
    return {
      problem: '"Version: other" needs the follow-up answer: "other: x.y.z" or "other: no raise".',
    };
  }
  return { choice: detail === "no raise" ? "none" : detail, line: line[0].trim() };
}

/**
 * Checks a PR's target and, for a promotion, its version choice. PRs go to
 * acceptance; only acceptance itself is promoted to main.
 * @param {{ body: string, base: string, head: string, latestVersion: string }} pr
 * @returns {string[]} the problems; empty when it passes
 */
export function checkPullRequest({ body, base, head, latestVersion }) {
  if (base === acceptanceBranch) return [];
  if (base !== productionBranch) {
    return [`PRs target \`${acceptanceBranch}\`, not \`${base}\`.`];
  }
  if (head !== acceptanceBranch) {
    return [
      `Only \`${acceptanceBranch}\` is merged into \`${productionBranch}\`. Change this PR's base to \`${acceptanceBranch}\`.`,
    ];
  }
  const parsed = parseVersionLine(body);
  if ("problem" in parsed) return [parsed.problem];
  try {
    targetVersion(latestVersion, parsed.choice);
  } catch (error) {
    return [/** @type {Error} */ (error).message];
  }
  return [];
}

/**
 * The version a merged promotion releases, or null for no raise.
 * @param {string} body
 * @param {string} latestVersion
 */
export function releaseVersion(body, latestVersion) {
  const parsed = parseVersionLine(body);
  if ("problem" in parsed) throw new Error(parsed.problem);
  const version = targetVersion(latestVersion, parsed.choice);
  return version === latestVersion ? null : version;
}

/** @param {string[]} args */
function git(...args) {
  return execFileSync("git", args, { encoding: "utf8" }).trim();
}

/**
 * The highest vX.Y.Z tag reachable from a ref, without the v.
 * @param {string} ref
 */
export function latestTaggedVersion(ref) {
  const tags = git("tag", "--merged", ref, "--list", "v*", "--sort=-v:refname")
    .split("\n")
    .filter((tag) => /^v\d+\.\d+\.\d+$/.test(tag));
  return tags[0]?.slice(1) ?? "0.0.0";
}

/**
 * The commits and files that head adds to base.
 * @param {string} base
 * @param {string} head
 */
export function rangeOf(base, head) {
  const range = `${git("merge-base", base, head)}..${head}`;
  const commits = git("log", "--format=%B%x00", range)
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
  return { commits, files };
}

/**
 * @param {string} base
 * @param {string} head
 */
function suggest(base, head) {
  const { bump, reason } = suggestBump(rangeOf(base, head));
  const version = latestTaggedVersion(base);
  const next = nextVersions(version);
  console.log(`Suggested: ${bump} (${reason})`);
  console.log(
    `Latest release is ${version}: major ${next.major}, minor ${next.minor}, patch ${next.patch}, other: an exact version, or no raise`,
  );
}

function check() {
  const problems = checkPullRequest({
    body: process.env["BODY"] ?? "",
    base: process.env["BASE_REF"] ?? "",
    head: process.env["HEAD_REF"] ?? "",
    latestVersion: process.env["LATEST_VERSION"] || "0.0.0",
  });
  for (const problem of problems) console.log(`::error::${problem}`);
  if (problems.length) process.exit(1);
  console.log("The PR targets the right branch and records the version choice where needed.");
}

function release() {
  const version = releaseVersion(
    process.env["BODY"] ?? "",
    process.env["LATEST_VERSION"] || "0.0.0",
  );
  process.stdout.write(version ?? "");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [
    command = "suggest",
    base = `origin/${productionBranch}`,
    head = `origin/${acceptanceBranch}`,
  ] = process.argv.slice(2);
  if (command === "check") check();
  else if (command === "release") release();
  else suggest(base, head);
}
