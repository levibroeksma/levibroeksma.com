# 0015. Release notes from a section in the PR

- **Status:** Accepted
- **Date:** 2026-12-04

## Context

[ADR 0014](0014-release-on-merge.md) publishes a GitHub Release for every merged PR that raises the version. The workflow used the squash commit message as the notes. With the repository's squash default ("commit messages"), that message lists every branch commit, including `chore(release): bump version to x.y.z` and the `Co-authored-by` and `Claude-Session` trailers, and GitHub appends its own `Co-authored-by` line. Levi wants the notes to state only what the PR did, with no co-author lines.

## Decision

- **Every PR has a `## Release notes` section** in its body (`.github/pull_request_template.md`): one to three lines on what the PR changes, for someone reading the changelog. No version bumps, tooling, process or co-author lines.
- **The release workflow reads the merged PR, not the commit.** It finds the PR for the merge commit through the GitHub API and runs `scripts/release-notes.mjs build`, which publishes:

  ```
  ### Documentation

  The design system now specifies the theme toggle: a three-way pill next to the language switch.

  #24 · Full changelog (v0.11.7...v0.11.8)
  ```

- **The heading comes from the PR title's type:** feat → Features, fix → Fixes, perf → Performance, docs → Documentation, revert → Reverts, a breaking `!` → Breaking changes, everything else → Maintenance.
- **Fallback:** if the section is empty, the notes use the title's summary ("Specify the approved theme toggle").
- **Enforced:** the `PR title` check fails when the section is empty, except for Dependabot PRs and `Version: other: no raise`, which don't release.
- **Safety net:** HTML comments and lines starting with `Co-authored-by:`, `Claude-Session:` or `Signed-off-by:` are dropped from the section.

## Consequences

- Release notes are short, written for a reader, and never contain commit trailers or version-bump commits.
- Each PR needs a few extra lines, reviewed with the PR.
- The commits on `main` still carry the squash message. Setting the repository's squash default to "Pull request title" (by hand, in the repository settings) keeps `main` clean too; the notes don't depend on it.

## Alternatives considered

- **PR title and link only:** no extra writing, but says no more than the title.
- **Keep a Changelog style grouping only:** built for releases that bundle many PRs; with one PR per release it is one heading and one bullet. The type heading keeps that grouping available.
- **The PR's "What and why" section:** written for reviewers, long, and mixes in process lines such as the version bump.
- **Filter trailers out of the commit message:** still lists the branch commits and the bump commit.
