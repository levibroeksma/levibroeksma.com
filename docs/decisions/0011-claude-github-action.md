# 0011. Claude Code GitHub Action

- **Status:** Proposed (not enabled yet)
- **Date:** 2026-12-02

## Context

Levi wants agents to be able to work from GitHub itself, for example by mentioning `@claude` on an issue or PR, but not yet.

## Decision (when enabled)

- Use `anthropics/claude-code-action`, pinned to a commit SHA.
- Set it up from Claude Code with `/install-github-app`. That installs the Claude GitHub App on this repository and adds the secret.
- Authenticate with Levi's Claude subscription: `CLAUDE_CODE_OAUTH_TOKEN`, created with `claude setup-token`. An `ANTHROPIC_API_KEY` works too, but costs per use.
- Trigger only on `@claude` mentions from Levi (check `github.actor`), so strangers on this public repository can't spend the quota.
- The action reads `AGENTS.md` through Claude Code's fallback (see [ADR 0007](0007-agents-md.md)) and follows the same rules: correctly named branch, Conventional Commit PR title, no merging.
- Automatic review on every PR is optional and can be added later.

## Consequences

- Issues written with the issue forms become ready-to-run tasks.
- Runs use Levi's Claude usage limits.

## Alternatives considered

- **Only local or web Claude Code sessions:** works today and needs no setup, which is why this ADR stays Proposed for now.
