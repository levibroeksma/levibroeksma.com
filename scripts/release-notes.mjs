#!/usr/bin/env node
// @ts-check
/**
 * Release notes from pull requests (ADR 0015, ADR 0019). Each PR into
 * acceptance has a short "## Release notes" section. The promotion PR to main
 * combines those sections under headings for each PR title's type, and the
 * release workflow publishes the promotion's section with a compare link.
 * The notes never come from commit messages, so commit trailers
 * (Co-authored-by, Claude-Session) stay out.
 *
 *   node scripts/release-notes.mjs build   print the release notes (PR_BODY, PR_NUMBER, REPO, TAG, PREVIOUS_TAG env)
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

/** The order of the headings in combined notes. */
const headingOrder = [
  "Breaking changes",
  "Features",
  "Fixes",
  "Performance",
  "Documentation",
  "Reverts",
  "Maintenance",
  "Changes",
];

const automationBranchPattern = /^(dependabot|renovate)\//;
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
 * One PR's notes as list items that each end with a link to the PR. Notes
 * that are already a list keep their items; other text becomes one item.
 * @param {string} notes
 * @param {string} link
 */
export function asListItems(notes, link) {
  const lines = notes
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  const items = [];
  for (const line of lines) {
    const item = /^[-*]\s+(.*)$/.exec(line);
    if (item) items.push(item[1] ?? "");
    else if (items.length) items[items.length - 1] += ` ${line}`;
    else items.push(line);
  }
  return items.map((item) => `- ${item} (${link})`).join("\n");
}

/**
 * The combined release notes for a promotion: each PR's notes, or its title
 * summary when it has none, grouped under the heading for its title's type.
 * @param {{ number: number | string, title: string, body: string }[]} pulls
 * @param {string} repo owner/name
 */
export function combineReleaseNotes(pulls, repo) {
  /** @type {Map<string, string[]>} */
  const groups = new Map();
  for (const pull of pulls) {
    const heading = headingFor(pull.title);
    const link = `[#${pull.number}](https://github.com/${repo}/pull/${pull.number})`;
    const notes = releaseNotesSection(pull.body) || summaryOf(pull.title);
    groups.set(heading, [...(groups.get(heading) ?? []), asListItems(notes, link)]);
  }
  return headingOrder
    .filter((heading) => groups.has(heading))
    .map((heading) => `### ${heading}\n\n${(groups.get(heading) ?? []).join("\n")}`)
    .join("\n\n");
}

/**
 * The GitHub Release notes for a merged promotion PR.
 * @param {{ body: string, number?: string | undefined, repo: string, tag: string, previousTag?: string | undefined }} release
 */
export function buildReleaseNotes({ body, number, repo, tag, previousTag }) {
  const text = releaseNotesSection(body);
  const links = [];
  if (number) links.push(`[Promotion #${number}](https://github.com/${repo}/pull/${number})`);
  if (previousTag) {
    links.push(`[Full changelog](https://github.com/${repo}/compare/${previousTag}...${tag})`);
  }
  return [text, links.join(" · ")].filter(Boolean).join("\n\n") + "\n";
}

/**
 * Checks a PR has release notes. Dependency update PRs fall back to their
 * title, and a promotion without a version raise doesn't release.
 * @param {{ body: string, branch: string }} pr
 * @returns {string[]} the problems; empty when it passes
 */
export function checkReleaseNotes({ body, branch }) {
  if (automationBranchPattern.test(branch) || noRaisePattern.test(body)) return [];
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
        body: env["PR_BODY"] ?? "",
        number: env["PR_NUMBER"] || undefined,
        repo: env["REPO"] ?? "",
        tag: env["TAG"] ?? "",
        previousTag: env["PREVIOUS_TAG"] || undefined,
      }),
    );
  }
}
