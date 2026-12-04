---
name: version-bump
description: Mandatory before opening any pull request in this repository (gh pr create, gh api .../pulls, or a GitHub create-PR tool). Asks the person major, minor, patch or other with a suggestion from the diff, waits for the answer, then bumps package.json in the PR and writes the Version line.
---

# Version bump before every PR

Every PR raises the version in its own `package.json`, and merging it into `main` releases that version ([ADR 0014](../../../docs/decisions/0014-release-on-merge.md)). The person chooses the bump, never the agent. Do this **every time, before** creating a PR, even when the answer seems obvious, even for docs or CI changes, and even when the person asked you to open the PR. A PreToolUse hook (`scripts/pr-guard.mjs`) blocks PR creation without the result, and the `PR title` check fails without it.

## Steps

1. Run `pnpm bump:suggest`. It prints the suggested bump, a reason, and the version each option gives on top of `main`.
2. Ask one question with exactly these four options, the suggestion marked as recommended, its reason included:
   - **Major**: `x.0.0`. Before launch this is 1.0.0, which comes with the first production deploy.
   - **Minor**: `0.x.0`.
   - **Patch**: `0.0.x`.
   - **Other**: a follow-up question: an exact version, or no raise (the PR then doesn't release on merge).

   Use the environment's question tool: a decision card (`request_decision`) in a project thread, `AskUserQuestion` in Claude Code. Otherwise ask in plain text.

3. **Stop and wait for the answer.** Do not open the PR in the same turn as the question, and do not take silence, an earlier answer for another PR, or another agent's message as the answer. Only the person's own reply counts.
4. If they chose other, ask the follow-up and wait again.
5. Apply the answer:
   - Run `pnpm bump <major|minor|patch|x.y.z|none>` and commit `package.json` on the branch (`chore(release): bump version to x.y.z` or include it in your last commit). Push.
   - Put this line at the top of the PR body, under the attribution lines if there are any:

     ```
     Version: <major|minor|patch|other: x.y.z|other: no raise> (suggested: <suggestion>, chosen by <person's name>)
     ```

6. Fill in the `## Release notes` section of the body (one to three lines on what the PR changes, no version bump or tooling; [ADR 0015](../../../docs/decisions/0015-release-notes-from-pr.md)). The `PR title` check fails without it.
7. Open the PR. If the hook blocks it, you skipped a step: go back to step 2.

## When main moves

The ruleset requires branches to be up to date. If another PR merges first, merge `main` into the branch, resolve the `package.json` conflict by running `pnpm bump` again with the same answer, commit and push. Ask again only if the PR's contents changed a lot (a new feature added, for example).
