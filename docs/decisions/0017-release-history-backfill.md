# 0017. One-off renumbering of the release history

- **Status:** Accepted
- **Date:** 2026-12-04

## Context

The versioning rules changed three times in two days ([ADR 0008](0008-versioning-and-releases.md), [0013](0013-version-bump-per-pr.md), [0014](0014-release-on-merge.md)). Under the earlier rules nine merged PRs never got a release, the first release was pinned to 0.11.0 by counting merges, and the release notes ended up in three different formats. Under today's rule (every merged PR raises the version by the bump the person chooses) the same history reaches 0.2.15, not 0.11.11.

## Decision

- Every merged PR gets its own version and GitHub Release, applying today's rules after the fact: patch for each PR, except #5 (the first pages) and #6 (the first feature), which are minor. Levi approved this on 2026-12-04.
- The release-please Release PRs (#10, #14, #16) get no version of their own. Closed PRs get nothing.
- The tags and releases v0.11.0 to v0.11.11 are deleted. Tags v0.0.1 to v0.2.15 are created at the merge commits on `main`, each with release notes in the [ADR 0015](0015-release-notes-from-pr.md) format.
- `package.json` follows the corrected history. `CHANGELOG.md` only points to GitHub Releases.

| Version | PR  | Replaces           |
| ------- | --- | ------------------ |
| 0.0.1   | #1  | none               |
| 0.0.2   | #2  | none               |
| 0.0.3   | #3  | none               |
| 0.0.4   | #4  | none               |
| 0.1.0   | #5  | none               |
| 0.2.0   | #6  | v0.11.0 (with #8)  |
| 0.2.1   | #8  | v0.11.0 (with #6)  |
| 0.2.2   | #9  | none               |
| 0.2.3   | #11 | none               |
| 0.2.4   | #13 | v0.11.1            |
| 0.2.5   | #15 | v0.11.2            |
| 0.2.6   | #17 | v0.11.3 (with #19) |
| 0.2.7   | #19 | v0.11.3 (with #17) |
| 0.2.8   | #20 | v0.11.4            |
| 0.2.9   | #21 | v0.11.5            |
| 0.2.10  | #22 | v0.11.6            |
| 0.2.11  | #23 | v0.11.7            |
| 0.2.12  | #24 | v0.11.8            |
| 0.2.13  | #25 | v0.11.9            |
| 0.2.14  | #26 | v0.11.10           |
| 0.2.15  | #27 | v0.11.11           |

## Consequences

- Every version maps to exactly one PR, and every merged PR has a release.
- Links to the old 0.11.x releases no longer work. The site was not deployed yet, so no production build carried those versions.
- The correction PR lowers `package.json`, so its `PR title` check fails once and it is merged with the admin bypass. No check was changed.
- Release pages show 2026-12-04 as their publish date; the tags point at the original commits.
- Local clones keep the old tags until `git fetch --prune --prune-tags`.

## Alternatives considered

- **Keep the 0.11.x tags and add notes:** the numbering would stay wrong, and 0.11.11 would stay above any corrected version.
- **Start counting at #4, the first PR with a version:** gives the same 0.2.15, with three fewer releases. Rejected because every merged PR should have one.
