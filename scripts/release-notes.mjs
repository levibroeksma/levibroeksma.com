#!/usr/bin/env node
// @ts-check
/**
 * Release notes from the merged pull request (ADR 0015). Each PR has a short
 * "## Release notes" section; the release workflow publishes it under a
 * heading for the PR title's type, with the PR and compare links. The notes
 * never come from the squash commit message, so commit trailers
 * (Co-authored-by, Claude-Session) and version-bump commits stay out.
 *
 *   node scripts/release-notes.mjs build   print the notes (PR_TITLE, PR_BODY, PR_NUMBER, REPO, TAG, PREVIOUS_TAG env)
 *   node scripts/release-notes.mjs check   check a PR has notes (PR_BODY, BRANCH env)
 */
import { fileURLToPath } from "node:url";

/** Headings by Conventional Commit type; other types are "Maintenance". */
const headings = /** @type {Record<string, string>} */ ({
  feat: "Features",
  fix: "Fixes",
  perf: "Performance",
  docs: "Documentation",
  revert: "Reverts",
});

const trailerPattern = /^\s*(co-authored-by|claude-session|signed-off-by)\s*:/i;
const noRaisePattern = /^Version:\s*other:\s*no raise\b/im;

/**
 * The heading for a Conventional Commit PR title.
 * @param {string} title
 */
export function headingFor(title) {
  const match = /^([a-z]+)(\([^)]*\))?(!)?:/.exec(title.trim());
  if (!match) return "Changes";
  if (match[3]) return "Breaking changes";
  return headings[match[1] ?? ""] ?? "Maintenance";
}

/**
 * The text of the PR body's "## Release notes" section, without HTML
 * comments or commit trailers. Empty when the section is missing or blank.
 * @param {string} body
 */
export function releaseNotesSection(body) {
  const lines = body
    .replace(/\r\n/g, "\n")
    .replace(/<!--[\s\S]*?-->/g, "")
    .split("\n");
  const start = lines.findIndex((line) => /^##\s+release notes\s*$/i.test(line.trim()));
  if (start === -1) return "";
  const section = [];
  for (const line of lines.slice(start + 1)) {
    if (/^#{1,2}\s/.test(line) || /^-{3,}\s*$/.test(line)) break;
    if (!trailerPattern.test(line)) section.push(line);
  }
  return section.join("\n").trim();
}

/**
 * The summary of a Conventional Commit title, capitalised, for when a PR has
 * no release notes: "docs(design): specify x" gives "Specify x".
 * @param {string} title
 */
export function summaryOf(title) {
  const summary = title
    .trim()
    .replace(/^[a-z]+(\([^)]*\))?!?:\s*/, "")
    .replace(/\s*\(#\d+\)$/, "");
  return summary.charAt(0).toUpperCase() + summary.slice(1);
}

/**
 * The GitHub Release notes for a merged PR.
 * @param {{ title: string, body: string, number?: string | undefined, repo: string, tag: string, previousTag?: string | undefined }} release
 */
export function buildReleaseNotes({ title, body, number, repo, tag, previousTag }) {
  const text = releaseNotesSection(body) || summaryOf(title);
  const links = [];
  if (number) links.push(`[#${number}](https://github.com/${repo}/pull/${number})`);
  if (previousTag) {
    links.push(`[Full changelog](https://github.com/${repo}/compare/${previousTag}...${tag})`);
  }
  return [`### ${headingFor(title)}`, text, links.join(" · ")].filter(Boolean).join("\n\n") + "\n";
}

/**
 * Checks a PR has release notes. Dependabot PRs and PRs without a version
 * raise don't release, so they don't need them.
 * @param {{ body: string, branch: string }} pr
 * @returns {string[]} the problems; empty when it passes
 */
export function checkReleaseNotes({ body, branch }) {
  if (/^dependabot\//.test(branch) || noRaisePattern.test(body)) return [];
  if (releaseNotesSection(body)) return [];
  return [
    'Fill in the "## Release notes" section of the PR body: one to three lines on what this PR changes, for the GitHub Release (see .github/pull_request_template.md).',
  ];
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const env = process.env;
  if (process.argv[2] === "check") {
    const problems = checkReleaseNotes({ body: env["PR_BODY"] ?? "", branch: env["BRANCH"] ?? "" });
    for (const problem of problems) console.log(`::error::${problem}`);
    if (problems.length) process.exit(1);
    console.log("The PR has release notes.");
  } else {
    process.stdout.write(
      buildReleaseNotes({
        title: env["PR_TITLE"] ?? "",
        body: env["PR_BODY"] ?? "",
        number: env["PR_NUMBER"] || undefined,
        repo: env["REPO"] ?? "",
        tag: env["TAG"] ?? "",
        previousTag: env["PREVIOUS_TAG"] || undefined,
      }),
    );
  }
}
