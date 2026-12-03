# 0013. Every merged PR raises the version, chosen when the PR is opened

- **Status:** Superseded by [0014](0014-release-on-merge.md)
- **Date:** 2026-12-03

## Context

Under [ADR 0008](0008-versioning-and-releases.md), only `feat`, `fix`, `perf` and `revert` raise the version, and the commit type alone decides by how much. Levi wants every merged PR to raise the version, and wants to decide the size of each raise himself, with a suggestion to start from.

The repository squash-merges with the branch's commit messages as the commit body (`squash_merge_commit_message: COMMIT_MESSAGES`), not the PR description as ADR 0009 says. A `Release-As:` line in the PR body therefore never reached release-please.

## Decision

- **Every merged PR raises the version, unless the author explicitly chooses no raise.** All changelog sections except `chore` are visible in `release-please-config.json`, so `docs`, `ci` and the other types also produce a release. `chore` stays hidden and is reserved for "no raise".
- **Before opening a PR, the author is asked: major, minor, patch or other.** `pnpm bump:suggest` suggests one from the branch's commits and files, with a reason and the resulting versions. The suggestion is marked as recommended; the person can overrule it. Agents ask and wait for the answer before opening the PR (AGENTS.md).
- **The PR title carries the choice to release-please:**

  | Choice               | Title                                     | Result                      |
  | -------------------- | ----------------------------------------- | --------------------------- |
  | major                | `!` after the type or scope (`feat!: …`)  | `x.0.0`                     |
  | minor                | `feat`                                    | `0.x.0`                     |
  | patch                | any other type except `chore`             | `0.0.x`                     |
  | other: exact version | any type, plus a `Release-As: x.y.z` line | exactly that version        |
  | other: no raise      | `chore`                                   | ships with the next release |

- `bump-minor-pre-major` is `false`, so a major before launch goes to `1.0.0`. `1.0.0` comes with the first production deploy, so the first major is the launch.
- "Other" asks a follow-up: an exact version, or no raise. An exact version is for example `1.0.0` at launch or a jump to a chosen number. No raise is for changes that should ride along with the next release. The `Release-As:` line goes in the PR body and as a footer of a branch commit, so it reaches `main` whatever the squash setting is.
- **The PR body records the choice:** `Version: minor (suggested: patch)`. The `PR title` check runs `scripts/version-bump.mjs check` and fails if the line is missing or doesn't match the title. Dependabot and Release PRs are exempt: their titles decide (`fix(deps)` is a patch, `chore(deps)` doesn't raise the version).
- The suggestion rules: a breaking commit or a removed or moved page is major; a `feat` commit or a new page, content entry or component is minor; anything else is patch.

This replaces the version rules in ADR 0008. Release-please, the Release PR and release = deploy stay as they are.

## Consequences

- Every merge has a version, including documentation and tooling changes.
- release-please groups the merges since the last release into one Release PR with the largest raise. Two PRs merged before the Release PR give one version, not two. To give every PR its own number, merge the Release PR after each PR.
- Choosing minor or major for a change that isn't a feature means using `feat` or `!` in the title. When that would misdescribe the change, choose "other" with an exact version.

## Alternatives considered

- **Labels per PR read by a custom workflow:** release-please can't read labels, so the workflow would have to compute versions itself and replace release-please's main job.
- **A computed `Release-As:` on every PR:** exact, but stale as soon as another PR merges first.
- **Keep the type alone deciding:** no question to answer, but `docs`, `ci` and similar PRs would not raise the version.

## Amendment (2026-12-03): enforce that the person chose

The AGENTS.md rule alone wasn't enough: an agent filled in `Version: patch` on PR #15 without asking. Now:

- A `version-bump` skill (`.claude/skills/version-bump/SKILL.md`) holds the procedure, so Claude Code loads it whenever a PR is about to be opened.
- A Claude Code `PreToolUse` hook (`scripts/pr-guard.mjs`, configured in `.claude/settings.json`) blocks creating a PR until the body has `Version: <choice> (suggested: <bump>, chosen by <name>)`.
- The `PR title` check requires the `chosen by` part.

These catch an agent that forgets. They can't prove that a person answered, because agents act with the person's GitHub token; an agent that writes `chosen by` without asking breaks an explicit rule.
