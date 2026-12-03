# 0008. Semantic versioning with release-please, and release = deploy

- **Status:** Accepted; the version rules are superseded by [0013](0013-version-bump-per-pr.md)
- **Date:** 2026-12-02

## Context

The site is built mostly by coding agents. Versions and release notes should follow from the work itself, with no manual bookkeeping. Levi wants every production change to be traceable to a version and a GitHub Release.

## Decision

- **SemVer** for the site as a whole, starting at `0.x`. `1.0.0` is the public launch.
  - Major: redesign, or a change to URL structure that breaks existing links.
  - Minor: a new section, feature or content type, or a new project case study.
  - Patch: fixes, content corrections and updates, production dependency updates.
- **Conventional Commits** on `main`. Because PRs are squash-merged (see [ADR 0009](0009-git-workflow.md)), the PR title is the commit, so the PR title is what must follow the format.
- **release-please** (`googleapis/release-please-action`, manifest mode, `release-type: node`) keeps a standing Release PR with the next version and the changelog. Merging it bumps `package.json`, updates `CHANGELOG.md`, tags `vX.Y.Z` and publishes a GitHub Release.
- The first release is `0.1.0` (`initial-version`). Without it, release-please starts at `1.0.0` when the manifest says `0.0.0`.
- Before `1.0.0`, every `feat` bumps the minor version and every `fix` the patch (`bump-patch-for-minor-pre-major: false`), and breaking changes also bump only the minor version (`bump-minor-pre-major`).
- `1.0.0` comes with the first production deploy, set with a `Release-As: 1.0.0` footer on that PR.
- **A release is a deploy.** Production is deployed only by the release workflow, in the same run that creates the release (`release_created == true`). Merges to `main` that are not a release don't deploy.
- Nobody edits the version, tags or `CHANGELOG.md` by hand. To force a version, use a `Release-As: x.y.z` footer in the PR body, which release-please reads from the squash commit.
- release-please runs with a fine-grained token in the `RELEASE_PLEASE_TOKEN` secret (contents and pull requests: read and write, this repository only). PRs opened with the default `GITHUB_TOKEN` don't trigger other workflows, so the Release PR would never get its required checks. The workflow falls back to `GITHUB_TOKEN` when the secret is missing.

This supersedes the deploy trigger in [ADR 0006](0006-ci-cd.md).

## Consequences

- Every production change has a version, a tag, a changelog entry and a GitHub Release.
- `chore`, `docs`, `ci`, `build`, `test`, `refactor` and `style` changes don't create a release on their own. They ship with the next `feat` or `fix`.
- Content edits ship only when Levi merges the Release PR. A typo fix is a `fix(content): …` PR plus the Release PR.
- Rolling back means reverting on `main` and releasing again, or redeploying an earlier version from the Cloudflare dashboard.

## Alternatives considered

- **Deploy every merge to `main`, releases as periodic markers:** faster, but production can run code that has no version.
- **semantic-release:** releases on every qualifying merge with no review step. release-please's Release PR gives Levi a single point of control.
- **Changesets:** built for multi-package libraries, and needs a changeset file per PR.
- **Manual tags and releases:** easy to forget and inconsistent.
