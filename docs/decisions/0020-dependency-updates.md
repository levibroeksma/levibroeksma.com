# 0020. Dependency updates with Renovate and a 48-hour release age

- **Status:** Accepted
- **Date:** 2026-12-06

## Context

Levi's rules for dependency updates (2026-12-06):

- Every update is automated up to a pull request. Breaking (major) updates are flagged, list what to check, and are tested by hand. Levi approves and merges every update himself. Nothing merges automatically.
- An update is installed only when the version is at least 48 hours old, so a broken or compromised release has time to be pulled before it reaches the site.
- Free tier only, with pnpm.
- Every PR targets the `acceptance` branch. The version is chosen on the `acceptance` to `main` promotion, not per PR.

[ADR 0010](0010-ci-and-automation.md) used Dependabot with grouped weekly PRs. Dependabot has a `cooldown`, but in grouped PRs it is not checked for each package, so one update that is old enough can bring along others that are not. Dependabot also can't update the Node version in `.nvmrc` or the pnpm version in `package.json`'s `packageManager` field.

## Decision

### Renovate as the update tool

Renovate, through the free Mend Renovate Community Cloud GitHub app, configured in `.github/renovate.json`:

- **Base branch:** `acceptance`.
- **Schedule:** Monday before 09:00, Europe/Amsterdam. At most 5 open update PRs.
- **48-hour release age:** `minimumReleaseAge: "2 days"` for every update, security fixes included. With `internalChecksFilter: "strict"`, Renovate picks the newest version that is at least 48 hours old and opens no PR for a version that is younger. Versions without a release timestamp are held (`minimumReleaseAgeBehaviour: "timestamp-required"`).
- **Grouping:** one PR for npm minor and patch updates, one for GitHub Actions minor, patch and digest updates, one for pnpm, one for Node.
- **Breaking (major) updates:** each one gets its own PR, opened as a draft with the `breaking` label and `(breaking)` at the end of the title. The PR body has a section that points to the breaking changes in the release notes Renovate includes, and a checklist of what to test by hand: the breaking changes are handled, `pnpm check` passes, the preview works in both languages, both themes and on desktop and mobile, navigation, the language redirect and the contact form work, and there are no new build or console warnings. Levi marks the PR ready for review only after these checks.
- **No automerge.** Levi reviews and merges every PR.
- **Covered:** npm `dependencies` and `devDependencies`, GitHub Actions (SHA pins and their version comments), the pnpm version (`packageManager`) and Node (`.nvmrc`). The `engines` range is left to us.
- **Titles:** Conventional Commits. `fix(deps): …` for production dependencies, `chore(deps): …` for the rest.

Update PRs carry no version bump and no release notes. They ship with the next promotion from `acceptance` to `main`, which chooses the version. Branches named `renovate/…` are exempt from the branch name, version and release notes checks.

### The same rule in pnpm

`pnpm-workspace.yaml` sets `minimumReleaseAge: 2880` (minutes). When Renovate, an agent or Levi adds or updates a package, pnpm resolves it and all of its transitive dependencies to versions that are at least 48 hours old. Renovate's own check only sees the packages it updates directly, so this covers the rest of the lockfile.

### Security

Dependabot alerts stay on, and Renovate reads them to open security PRs. Dependabot security updates are switched off: they target the default branch and ignore the 48-hour rule. A security fix younger than 48 hours shows on the Dependency Dashboard, where Levi can choose to apply it earlier.

## Consequences

- One Dependency Dashboard issue lists every open, pending and held update.
- Breaking updates can't be merged by accident: a draft PR can't be merged until it is marked ready.
- Renovate copies the release notes into the PR but can't pick out the breaking changes by itself. Reading them is part of the manual check.
- Updates arrive at least two days after release, and later when the Monday schedule falls in between.
- If a transitive dependency has no version older than 48 hours that fits, pnpm can't update the lockfile and Renovate reports an error on the PR. It resolves itself when the version is old enough.
- Renovate reads its config from the default branch, so it takes effect after this file is on the default branch.
- Levi installs the Renovate app and changes two repository settings by hand.

## Alternatives considered

- **Dependabot with `cooldown`:** already set up and needs no app, but the cooldown is not checked per package in grouped PRs, and it can't update Node or pnpm. Ungrouped PRs would mean one PR per package each week.
- **Renovate as a self-hosted GitHub Action:** no app install, but PRs opened with the default token don't trigger the PR checks, so it would need a personal access token or a GitHub App of our own.
- **Automerge for patch updates:** ruled out. Levi approves every update.
- **Breaking updates only after approval on the Dependency Dashboard:** hides them until someone ticks a box. Levi wants a PR for each one, flagged and tested by hand.
