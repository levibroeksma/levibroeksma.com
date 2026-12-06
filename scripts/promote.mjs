#!/usr/bin/env node
// @ts-check
/**
 * Writes the body of a promotion PR from acceptance to main (ADR 0019):
 * the person's version choice, the combined release notes of every PR the
 * promotion carries, and the list of those PRs. Needs `gh` with read access.
 *
 *   node scripts/promote.mjs <major|minor|patch|x.y.z|none> <name of who chose> > body.md
 */
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { combineReleaseNotes } from "./release-notes.mjs";
import {
  acceptanceBranch,
  latestTaggedVersion,
  productionBranch,
  rangeOf,
  suggestBump,
  targetVersion,
} from "./version-bump.mjs";

/**
 * The PR numbers in squash-merge subjects, such as "feat: add x (#12)",
 * oldest first.
 * @param {string[]} subjects newest first, as `git log` prints them
 */
export function pullNumbers(subjects) {
  return subjects
    .map((subject) => /\(#(\d+)\)$/.exec(subject.trim())?.[1])
    .filter((number) => number !== undefined)
    .reverse();
}

/**
 * The owner/name of a GitHub remote URL.
 * @param {string} url
 */
export function repoOf(url) {
  const match = /github\.com[:/]([^/]+\/[^/]+?)(?:\.git)?\/?$/.exec(url);
  if (!match?.[1]) throw new Error(`${url} is not a GitHub repository.`);
  return match[1];
}

/**
 * The Version line for a choice.
 * @param {string} choice major | minor | patch | none | x.y.z
 * @param {string} suggestion
 * @param {string} name
 */
export function versionLine(choice, suggestion, name) {
  const label =
    choice === "none" ? "other: no raise" : /^\d/.test(choice) ? `other: ${choice}` : choice;
  return `Version: ${label} (suggested: ${suggestion}, chosen by ${name})`;
}

/**
 * @param {string} command
 * @param {string[]} args
 */
function run(command, ...args) {
  return execFileSync(command, args, { encoding: "utf8" }).trim();
}

function main() {
  const [choice = "", ...nameParts] = process.argv.slice(2);
  const name = nameParts.join(" ").trim();
  if (!choice || !name) {
    console.error("Usage: pnpm release:body <major|minor|patch|x.y.z|none> <name of who chose>");
    process.exit(1);
  }
  const base = `origin/${productionBranch}`;
  const head = `origin/${acceptanceBranch}`;
  run("git", "fetch", "--tags", "origin", productionBranch, acceptanceBranch);

  const latest = latestTaggedVersion(base);
  const version = targetVersion(latest, choice);
  const { bump } = suggestBump(rangeOf(base, head));
  const repo = repoOf(run("git", "remote", "get-url", "origin"));
  const subjects = run(
    "git",
    "log",
    "--first-parent",
    "--no-merges",
    "--format=%s",
    `${base}..${head}`,
  )
    .split("\n")
    .filter(Boolean);
  const pulls = pullNumbers(subjects).map((number) => {
    const pull = JSON.parse(run("gh", "api", `repos/${repo}/pulls/${number}`));
    return { number, title: String(pull.title ?? ""), body: String(pull.body ?? "") };
  });

  const notes = combineReleaseNotes(pulls, repo);
  const list = pulls.map((pull) => `- #${pull.number} ${pull.title}`).join("\n");
  const release = version === latest ? `no release (stays ${latest})` : `v${version}`;
  process.stdout.write(
    [
      versionLine(choice, bump, name),
      "",
      "## Release notes",
      "",
      notes || "No pull requests to release.",
      "",
      "## Included pull requests",
      "",
      `Promotes \`${acceptanceBranch}\` to \`${productionBranch}\`: ${release}.`,
      "",
      list,
      "",
    ].join("\n"),
  );
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
