<!--
Title: Conventional Commit, e.g. `feat(cv): add education section`.
It becomes the squash commit on main and decides the next version.
-->

Version: <!-- major | minor | patch | other --> (suggested: <!-- from `pnpm bump:suggest` -->, chosen by <!-- the person who answered -->)

<!--
Every merged PR raises the version (ADR 0013). Ask the person before opening the PR; agents never choose.
The title must match the choice:
major = `!` after the type, minor = `feat`, patch = any other type except `chore`.
other = an exact version (add a `Release-As: x.y.z` line here and as a footer of a branch commit),
or no raise (use the `chore` type).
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
