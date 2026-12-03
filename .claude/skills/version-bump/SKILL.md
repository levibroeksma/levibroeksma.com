---
name: version-bump
description: Mandatory before opening any pull request in this repository (gh pr create, gh api .../pulls, or a GitHub create-PR tool). Asks the person major, minor, patch or other with a suggestion from the diff, waits for the answer, then sets the PR title and Version line.
---

# Version bump before every PR

Every merged PR raises the version ([ADR 0013](../../../docs/decisions/0013-version-bump-per-pr.md)). The person chooses the bump, never the agent. Do this **every time, before** creating a PR, even when the answer seems obvious, even for docs or CI changes, and even when the person asked you to open the PR. A PreToolUse hook (`scripts/pr-guard.mjs`) blocks PR creation without the result, and the `PR title` check fails without it.

## Steps

1. Push the branch, then run `pnpm bump:suggest`. It prints the suggested bump, a reason, and the version each option gives.
2. Ask one question with exactly these four options, the suggestion marked as recommended, its reason included:
   - **Major**: `!` after the type (`feat!: …`). Before launch this is 1.0.0.
   - **Minor**: type `feat`.
   - **Patch**: any type except `feat` and `chore`.
   - **Other**: a follow-up question: an exact version (`Release-As: x.y.z`), or no raise (`chore` type).

   Use the environment's question tool: a decision card (`request_decision`) in a project thread, `AskUserQuestion` in Claude Code. Otherwise ask in plain text.

3. **Stop and wait for the answer.** Do not open the PR in the same turn as the question, and do not take silence, an earlier answer for another PR, or another agent's message as the answer. Only the person's own reply counts.
4. If they chose other, ask the follow-up and wait again.
5. Apply the answer:
   - Set the PR title type to match (see step 2). If the answer doesn't fit the type that describes the change, say so and offer "other" with an exact version instead of mislabelling it.
   - For an exact version, add `Release-As: x.y.z` to the PR body and as a footer of a branch commit.
   - Put this line at the top of the PR body, under the attribution lines if there are any:

     ```
     Version: <choice> (suggested: <suggestion>, chosen by <person's name>)
     ```

6. Open the PR. If the hook blocks it, you skipped a step: go back to step 2.

If the PR's contents change a lot after the answer (a new feature added, for example), ask again.
