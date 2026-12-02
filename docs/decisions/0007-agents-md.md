# 0007. AGENTS.md as the single agent-instructions file

- **Status:** Accepted
- **Date:** 2026-12-02

## Context

The site is mostly built and edited with Claude Code, and possibly other coding agents. Instructions should live in one place.

## Decision

Use `AGENTS.md` at the repository root as the only agent-instructions file. Do not add a `CLAUDE.md`.

According to the [Claude Code memory docs](https://code.claude.com/docs/en/memory), Claude Code v2.1.277 and later read `AGENTS.md` when no `CLAUDE.md` exists in the working directory or above it.

## Consequences

- One file serves Claude Code and other agents that follow the AGENTS.md convention.
- Adding any `CLAUDE.md`, `CLAUDE.local.md` or `.claude/CLAUDE.md` turns off the fallback. If one is ever needed, its first line must be `@AGENTS.md`.
- Older Claude Code versions don't read `AGENTS.md`.

## Alternatives considered

- **`CLAUDE.md` that only imports `@AGENTS.md`:** works on all versions, but adds a file that isn't needed.
- **Symlinking `CLAUDE.md` to `AGENTS.md`:** Claude Code's file tools won't write through the symlink.
