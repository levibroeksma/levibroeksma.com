# 0019. Acceptance branch, and releases by promotion to main

- **Status:** Accepted
- **Date:** 2026-12-06

## Context

Under [ADR 0014](0014-release-on-merge.md), every PR into `main` carries its own version and merging it releases and deploys. Before launch, Levi wants a gate: changes are tested and approved on an acceptance site first, and production changes only when he promotes them. He also wants to combine several PRs into one release, so the version is chosen once per release, not once per PR.

## Decision

- **Two long-lived branches.** `acceptance` is the gateway: every PR targets it, including dependency updates. `main` is production and only changes by a **promotion PR** from `acceptance` to `main`.
- **PRs into acceptance** are squash-merged, as before ([ADR 0009](0009-git-workflow.md)). They have no version and no Version line, but still have a `## Release notes` section ([ADR 0015](0015-release-notes-from-pr.md)). Merging deploys the acceptance Worker (`wrangler deploy --env acceptance`, `.github/workflows/acceptance.yml`). PR previews are versions of the acceptance Worker.
- **The promotion PR** has head `acceptance` and base `main`. The version question (major, minor, patch, other) is asked there, with a suggestion from `pnpm release:suggest` over everything acceptance adds. `pnpm release:body <choice> <name>` writes its body: the Version line, the combined release notes of all included PRs grouped by type, and the list of PRs. Levi can edit the notes before merging.
- **The promotion is merged with a merge commit**, not squashed. A squash would put a commit on `main` that `acceptance` doesn't have, and the next promotion would conflict. The individual PR commits reach `main` unchanged.
- **The git tag is the version.** `package.json` has no `version` field. Merging a promotion raises the latest `vX.Y.Z` tag by the Version line, tags the merge commit, publishes a GitHub Release with the promotion's release notes and a compare link, and deploys the production Worker (`levibroeksma`). `other: no raise` merges without a release.
- **Rulesets.** `acceptance`: PRs only, squash only, linear history, up-to-date branches, required checks `PR title`, `Branch name` and `CI`. `main`: PRs only, merge commits only, the same checks, and up-to-date branches **not** required, because `main`'s merge commits never exist on `acceptance`. Both are in `.github/rulesets/`.
- **Checks.** The `PR title` check fails a PR into `main` whose head isn't `acceptance`, and a promotion without a valid Version line that names who chose. The PR-creation hook (`scripts/pr-guard.mjs`) blocks the same before the PR exists, and asks for an explicit base branch.
- `1.0.0` is still the release that launches the domain: choose major (or other: 1.0.0) on that promotion.

This supersedes [ADR 0014](0014-release-on-merge.md). It amends [ADR 0009](0009-git-workflow.md) (squash-only now applies to `acceptance`; `main` takes merge commits from promotions) and [ADR 0018](0018-private-preview-before-launch.md) (PR previews and the acceptance site run on the acceptance Worker; the production Worker stays private until launch).

## Consequences

- A release is one promotion PR and one question, however many PRs it carries.
- Nothing reaches production without passing the acceptance site first. A hotfix also goes through `acceptance`.
- PRs into acceptance no longer conflict on `package.json` when several are open.
- `main` history has merge commits; `acceptance` stays linear.
- The acceptance Worker (`wrangler.jsonc` env `acceptance`) and its Access protection are set up with the domain work.

## Alternatives considered

- **A bump PR into acceptance, then the promotion:** keeps `version` in `package.json`, but two PRs and two merges per release.
- **A release branch plus an automatic merge of main back into acceptance:** one PR, but GitHub Actions would need to bypass the acceptance ruleset.
- **Squash the promotion:** `acceptance` and `main` would diverge after every release.
