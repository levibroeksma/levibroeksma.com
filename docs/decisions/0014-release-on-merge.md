# 0014. Bump the version in the PR, release on merge

- **Status:** Superseded by [0019](0019-acceptance-branch-and-promotion.md)
- **Date:** 2026-12-03

## Context

[ADR 0013](0013-version-bump-per-pr.md) let the person choose each PR's bump, but release-please still applied it afterwards in a separate Release PR, and only released when that Release PR was merged. Levi wants the version raised in the same PR as the change, and the release to happen automatically when that PR is merged into `main`.

## Decision

- **The PR carries its version.** Before a PR is opened, the person is asked major, minor, patch or other (other: an exact version, or no raise), with a suggestion from `pnpm bump:suggest`. `pnpm bump <choice>` then sets `version` in `package.json` on the branch, always computed from `main`'s version.
- **The PR body records the choice:** `Version: minor (suggested: patch, chosen by Levi)`, or `other: x.y.z` / `other: no raise`. The `PR title` check fails unless the line names who chose and `package.json` is exactly that bump above `main` (equal for no raise).
- **Merging releases.** `.github/workflows/release.yml` runs on every push to `main`. If `package.json` has a version without a tag, it creates `vX.Y.Z`, publishes a GitHub Release with the PR's release notes ([ADR 0015](0015-release-notes-from-pr.md)), and will deploy. A merge without a new version (no raise, Dependabot) doesn't release or deploy.
- **The PR title type no longer decides the version.** It only describes the change. A docs PR can be a minor without being called `feat`.
- **GitHub Releases are the changelog.** `CHANGELOG.md` is frozen at 0.11.2. (Amended by [ADR 0017](0017-release-history-backfill.md): it now only points to GitHub Releases.)
- **Branches must be up to date** (`strict_required_status_checks_policy` in the ruleset), so the version check always runs against the latest `main`. When another PR merges first, both PRs changed the same `package.json` line, so the second gets a conflict: merge `main` in and run `pnpm bump` again with the same answer.
- `1.0.0` is still the first production deploy: choose major (or other: 1.0.0) on that PR.
- The `version-bump` skill, the PR-creation hook (`scripts/pr-guard.mjs`) and the "chosen by" requirement from ADR 0013 stay.

Removed: release-please (action, `release-please-config.json`, `.release-please-manifest.json`), the Release PR, `Release-As`, the `RELEASE_PLEASE_TOKEN` secret, and the title-type-to-bump mapping.

This supersedes [ADR 0008](0008-versioning-and-releases.md) and [ADR 0013](0013-version-bump-per-pr.md). Release = deploy stays.

## Consequences

- Every merged PR with a raise gets its own version, tag and release; nothing is grouped.
- Merging is the release: there is no second review step before production. Review the PR's preview deploy before merging.
- When two PRs are open, the second needs an update and a re-run of `pnpm bump` after the first merges.
- The `RELEASE_PLEASE_TOKEN` secret can be deleted in the repository settings.

## Alternatives considered

- **Keep release-please and merge the Release PR after every PR:** still a second PR per change.
- **semantic-release or a tag computed on merge from labels:** the version would still be decided after the PR, not in it.
- **Update CHANGELOG.md in every PR:** every pair of open PRs would conflict on it; GitHub Releases hold the same notes.
