# 0009. Git workflow: branch names, squash merges and repository rules

- **Status:** Accepted
- **Date:** 2026-12-02

## Context

Agents open most branches and pull requests. Names and titles should say what the work is, and `main` should only change through reviewed, checked PRs. Levi works alone, so rules that need a second reviewer would block every PR.

## Decision

### Branches

- Format: `<type>/<short-kebab-description>`, optionally with an issue number: `feat/contact-form`, `fix/12-nl-date-format`.
- Types are the Conventional Commit types: `feat`, `fix`, `perf`, `refactor`, `docs`, `style`, `test`, `build`, `ci`, `chore`, `revert`.
- Lowercase letters, digits and hyphens only. No `claude/…` or other tool-generated names.
- Automation branches are exempt: `dependabot/…` (`release-please--…` until [ADR 0014](0014-release-on-merge.md) removed release-please).
- A `Branch name` check on every PR enforces this.

### Commits and pull requests

- PR titles follow Conventional Commits: `type(scope): summary`, lowercase type, imperative summary, no trailing period. A `PR title` check enforces this.
- Common scopes: `content`, `i18n`, `cv`, `contact`, `worker`, `design`, `deps`. Scopes are optional.
- `!` after the type or scope marks a breaking change.
- Commits on a branch should also follow the format (see `.gitmessage`), but only the PR title is enforced, because PRs are squash-merged.
- PR bodies follow `.github/pull_request_template.md`.
- **Only Levi merges.** Agents never merge and never enable auto-merge.

### Repository settings

- Squash merge only, with the PR title and body as the commit message.
- Merged branches are deleted automatically.
- Auto-merge disabled.

### Ruleset on `main`

Stored as code in `.github/rulesets/main.json` (import it under Settings → Rules → Rulesets):

- Changes only through a pull request, squash only, conversations resolved.
- No required approvals.
- Required checks: `PR title`, `Branch name`, and the CI check from [ADR 0010](0010-ci-and-automation.md) once it exists.
- Linear history, no force pushes, no deletion.
- Repository admins may bypass only when merging a pull request, as a safety valve. They can't push to `main` directly.

## Consequences

- `main` history reads as a changelog, one commit per PR.
- Agents need to name branches deliberately. In Claude Code on the web, the session suggests a `claude/…` branch. The AGENTS.md rule tells agents to create a correctly named branch instead.
- Required checks must be updated in the ruleset when CI jobs are renamed.

## Alternatives considered

- **Merge commits or rebase merges:** keep branch commits on `main`, so every commit would need to be well-formed and history gets noisy.
- **Commit message linting with commitlint and Husky:** adds a Node dependency and local hooks before there is a project. The PR title check covers what reaches `main`.
- **Classic branch protection:** works, but rulesets can be exported, versioned and re-imported.
