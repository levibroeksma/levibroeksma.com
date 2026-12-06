<!--
Base branch: acceptance. Title: Conventional Commit, e.g. `feat(cv): add education section`. It becomes the squash commit.
A promotion from acceptance to main uses the body from `pnpm release:body` instead of this template (ADR 0019).
-->

## Release notes

<!--
One to three lines for the GitHub Release, for someone reading the changelog:
what changed on the site or in the repo. No version bumps, tooling or process.
The release that carries this PR lists it under a heading for the title's type (Features, Fixes, Documentation, ...).
-->

## What and why

<!-- What changes, and why. Link the issue: "Closes #12". -->

## How to verify

<!-- Steps, pages to open, or the preview URL. Screenshots for UI changes (both languages, light and dark). -->

## Checklist

- [ ] `pnpm check` passes locally
- [ ] Content and UI strings exist in both `nl` and `en`
- [ ] `docs/architecture.md` or an ADR is updated if the architecture changed
- [ ] No hard-coded design values, secrets or paid services
- [ ] Breaking change is marked with `!` in the title (and explained above)
