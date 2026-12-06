# 0010. CI checks, preview deploys and repository automation

- **Status:** Accepted. The Dependencies section is superseded by [0020](0020-dependency-updates.md).
- **Date:** 2026-12-02

## Context

Agents need fast, unambiguous feedback, and Levi needs to review their work without running it locally. The repository is public, so GitHub Actions and GitHub's security features are free.

## Decision

### Pull request checks

Workflow `.github/workflows/pr.yml`, on every PR to `main`:

- `PR title`: Conventional Commits title (`amannn/action-semantic-pull-request`), and the `package.json` version matches the bump the `Version:` line says the person chose ([ADR 0014](0014-release-on-merge.md)).
- `Branch name`: matches [ADR 0009](0009-git-workflow.md).

Added when the site is scaffolded, as one required `CI` job:

- Typecheck (`astro check`), lint, format check, unit tests (Vitest), build.
- End-to-end tests (Playwright), including automated accessibility checks with axe on every page template in both languages.
- Link check on the built site, internal links only, so external sites can't break the build.

The same steps run locally with a single `pnpm check` command. Agents run it before pushing.

### Preview deploys

Every PR uploads a Worker version with `wrangler versions upload --preview-alias pr-<number>`, and a comment on the PR links to its preview URL. Previews don't affect production. Added with the scaffold.

### Production deploys

Only from the release workflow, see [ADR 0014](0014-release-on-merge.md).

### Dependencies

- Dependabot, weekly on Monday, for npm and GitHub Actions. Minor and patch updates are grouped into one PR per ecosystem. Majors get their own PR.
- Commit prefixes: `fix(deps)` for production npm dependencies, `chore(deps)` for dev dependencies and Actions. Dependabot PRs don't change the version, so they ship with the next release ([ADR 0014](0014-release-on-merge.md)).
- Levi reviews and merges Dependabot PRs. No auto-merge.

### Supply chain and security

- Third-party Actions are pinned to a full commit SHA with the version in a comment. Dependabot keeps the pins current.
- Workflows declare least-privilege `permissions`.
- Enabled in repository settings: secret scanning with push protection, Dependabot alerts and security updates, and CodeQL default setup.

### Issue and PR templates

- Issue forms for features, bugs and content changes, so an issue can be handed to an agent as a complete task.
- A PR template with a checklist that matches AGENTS.md.

### Editor and Git defaults

- `.editorconfig` and `.gitattributes` (LF line endings) so agents and editors produce the same formatting.
- `.gitmessage` commit template.

This supersedes the CI part of [ADR 0006](0006-ci-cd.md).

## Consequences

- Required checks run in a few minutes and fail with a clear message.
- Preview URLs make review possible from a phone.
- Weekly Dependabot PRs need a few minutes of Levi's time.

## Alternatives considered

- **Renovate:** more flexible, but needs an app install and more configuration. Dependabot's grouping is enough here.
- **Lighthouse CI as a required check:** scores vary between runs. Can be added later as a non-blocking report.
- **Checking external links in CI:** flaky. Can run as a scheduled, non-blocking job later.
