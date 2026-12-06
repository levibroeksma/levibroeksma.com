---
name: version-bump
description: Mandatory before opening a promotion pull request from acceptance to main in this repository (a release). Asks the person major, minor, patch or other with a suggestion from what acceptance adds, waits for the answer, then writes the promotion body with the Version line and the combined release notes. PRs into acceptance need no version.
---

# Version choice before every promotion

Every PR targets `acceptance` and has no version. A release is a promotion PR from `acceptance` to `main`, and merging it tags and releases the version the person chose ([ADR 0019](../../../docs/decisions/0019-acceptance-branch-and-promotion.md)). The person chooses the bump, never the agent. Open a promotion only when the person asks for a release, and do this **every time, before** creating it, even when the answer seems obvious. A PreToolUse hook (`scripts/pr-guard.mjs`) blocks a PR into `main` without the result, and the `PR title` check fails without it.

## Steps

1. Run `pnpm release:suggest`. It prints the suggested bump for everything `acceptance` adds to `main`, a reason, and the version each option gives on top of the latest release tag.
2. Ask one question with exactly these four options, the suggestion marked as recommended, its reason included:
   - **Major**: `x.0.0`. Before launch this is 1.0.0, which comes with the domain launch.
   - **Minor**: `0.x.0`.
   - **Patch**: `0.0.x`.
   - **Other**: a follow-up question: an exact version, or no raise (the promotion then merges without a release).

   Use the environment's question tool: a decision card (`request_decision`) in a project thread, `AskUserQuestion` in Claude Code. Otherwise ask in plain text.

3. **Stop and wait for the answer.** Do not open the PR in the same turn as the question, and do not take silence, an earlier answer for another release, or another agent's message as the answer. Only the person's own reply counts.
4. If they chose other, ask the follow-up and wait again.
5. Run `pnpm release:body <major|minor|patch|x.y.z|none> <person's name> > body.md`. It writes the Version line, `## Release notes` with every included PR's notes grouped by type, and `## Included pull requests`. Put the attribution lines, if any, above it.
6. Open the PR with head `acceptance`, base `main`, and a title such as `chore(release): v0.14.0`. If the hook blocks it, you skipped a step: go back to step 2.
7. Tell the person it must be merged with a merge commit (the `main` ruleset allows only that).

## When acceptance moves

If another PR merges into `acceptance` before the promotion is merged, the promotion carries it too. Run `pnpm release:body` again with the same answer and update the PR body, so the release notes list it. Ask again only if the new PR changes the size of the release (a new feature in a patch release, for example).
