# AGENTS.md

Instructions for coding agents (Claude Code and others) working on this repository. This is the single source of agent instructions. **Do not add a `CLAUDE.md`**: Claude Code reads this file only when no `CLAUDE.md` exists (see [ADR 0007](docs/decisions/0007-agents-md.md)).

## Project

levibroeksma.com is Levi Broeksma's bilingual (Dutch and English) portfolio: an online CV and contact form now, with project showcases next. Read these before making changes:

- [docs/goals.md](docs/goals.md): purpose, audience, scope, and non-goals
- [docs/architecture.md](docs/architecture.md): how the site is built
- [docs/design-system.md](docs/design-system.md): tokens, units, typography, effects and component specs. Build components from it.
- [docs/decisions/](docs/decisions/README.md): architecture decisions. Follow them. Propose a new ADR rather than silently deviating.

## Stack

Astro (static output, TypeScript strict), content collections with Zod schemas, and a Cloudflare Worker with static assets for `/` (language redirect) and `/api/*` (contact form). Builds and deploys run in GitHub Actions. Package manager: pnpm.

## Rules

### Content

- All CV and project content lives in `src/content/` and must match the collection schemas. Never hard-code content in components.
- Every piece of content and every UI string exists in **both `nl` and `en`**. Never add one language without the other. Dutch is the primary language, so write natural Dutch, not a literal translation.
- UI strings go in `src/i18n/{nl,en}.ts`.

### Code

- TypeScript strict. No `any` without a comment explaining why.
- Prefer Astro components. Use a Vue or React island only when client-side state is needed.
- Ship as little client-side JavaScript as possible. Forms must work without JavaScript. The contact form is the one exception, because Turnstile needs JavaScript ([ADR 0004](docs/decisions/0004-contact-form.md)); without it, the form shows another way to reach Levi.
- Design leads the code. Don't build components or add styling, colours, fonts or other design values that aren't in the agreed design system.
- Use design tokens (`src/styles/tokens.css`) for colour, spacing, type, and similar values. Don't hard-code those values. Style components with scoped `<style>` blocks; no utility framework (see [ADR 0012](docs/decisions/0012-design-system-foundations.md)).
- Sizes are relative to the visitor's font size: `rem` (and `em` in media queries), never `px` except for hairline border, outline and stroke widths. Stylelint enforces it (see [ADR 0017](docs/decisions/0016-relative-units.md)).
- Import through the path aliases in `tsconfig.json` (`@assets/…`, `@components/…`, `@layouts/…`, `@lib/…`, `@i18n`, `@styles/…`, `@scripts/…`, `@worker/…`), in tests too. A relative path is only allowed within the same folder, such as `./types`. ESLint blocks `../` imports.
- No single-letter names. The only exceptions are loop variables and callback parameters, such as `users.map((u) => u.name)`, and `z` from `astro/zod` (its exported name; approved by Levi). ESLint enforces it.
- Every component that takes props has an interface named `<Component>Props` in its folder's `types.ts`, imported into the component as `import type { SectionProps as Props } from "./types"`. No interfaces or type aliases inside `.astro` files; ESLint blocks them.
- Combine class names with `classNames()` from `@lib/classNames`, never `class:list`. ESLint blocks `class:list`.
- Comments only say what the code can't: no restating what it does, and no repeating a decision that an ADR already records. Keep them short and write them in ASD-STE100 Simplified Technical English: short sentences, active voice, one idea per sentence.
- Document an interface with one JSDoc block above it, using `@property` for members that need a note. No comments between members; ESLint blocks them.
- Accessibility is required: semantic HTML, WCAG 2.2 AA contrast, visible focus, `prefers-reduced-motion`, and alt text in both languages.
- Free tier only. Don't introduce paid services or dependencies that need an account without an ADR.

### Pages and i18n

- Write each page once in `src/pages/[locale]/` with `getStaticPaths` over `locales`. Don't create separate `nl/` and `en/` page files.
- Build links with `localizedPath()` from `src/i18n`, never by concatenating strings.
- Add every new page template to `tests/e2e/pages.spec.ts`, so it is checked with axe in both languages.

### Worker

- Keep the Worker small: language redirect and `/api/*` only. Static pages must not depend on it.
- Secrets (Turnstile, Cloudflare tokens) go in Worker secrets or GitHub secrets. Never commit them.

### Documentation

- When a change affects the architecture, update `docs/architecture.md` in the same change.
- For a significant new decision, add an ADR from `docs/decisions/template.md`.
- Keep `README.md` setup instructions in sync with the actual commands.

### Workflow

- Before considering work done, run `pnpm check` (typecheck, lint, format check, unit tests, build, link check, end-to-end tests). CI runs the same command.
- Every PR targets `acceptance`. Merging it deploys the acceptance site, where Levi tests and approves. `main` is production and only changes by a promotion PR from `acceptance` ([ADR 0019](docs/decisions/0019-acceptance-branch-and-promotion.md)). Never push to `acceptance` or `main` directly.
- **Only Levi merges.** Never merge a PR and never enable auto-merge.

### Branches

- Name every branch `<type>/<short-kebab-description>`, optionally with an issue number: `feat/contact-form`, `fix/12-nl-date-format`, `docs/adr-preview-deploys`.
- `<type>` is one of the Conventional Commit types below. Lowercase letters, digits and hyphens only.
- Don't use tool-generated names such as `claude/…`. If your environment suggests or checks out such a branch, create a correctly named branch from the latest `acceptance` instead and push that. This rule is Levi's standing permission to do so.
- A `Branch name` check fails the PR otherwise. See [ADR 0009](docs/decisions/0009-git-workflow.md).

### Commits, PR titles and versions

- PRs into `acceptance` are squash-merged, so **the PR title becomes the commit**, and later reaches `main` unchanged. It must be a Conventional Commit: `type(scope): summary`, with an imperative, lowercase summary and no trailing period. A `PR title` check enforces it. The type describes the change; it doesn't decide the version.
- Types (see [ADR 0009](docs/decisions/0009-git-workflow.md)):

  | Type                                                        | Use for                                                  |
  | ----------------------------------------------------------- | -------------------------------------------------------- |
  | `feat`                                                      | New section, feature, content type or project case study |
  | `fix`                                                       | Bug fixes, content corrections and updates               |
  | `perf`                                                      | Performance improvements                                 |
  | `refactor`, `style`, `test`, `docs`, `build`, `ci`, `chore` | Everything that doesn't change what visitors get         |
  | `revert`                                                    | Reverting an earlier change                              |

- Mark breaking changes (redesign, changed URLs) with `!`: `feat(i18n)!: rename /en/work to /en/projects`.
- Common scopes: `content`, `i18n`, `cv`, `contact`, `worker`, `design`, `deps`.
- Write branch commits in the same format (`.gitmessage`), small and focused, with a body that explains why.
- Fill in the PR body from `.github/pull_request_template.md`, and link the issue with `Closes #N`.
- Write the PR body's **Release notes** section: one to three lines on what the PR changes, for someone reading the changelog. No version bumps, tooling, process or co-author lines. The promotion PR combines these sections under a heading for each title's type, and the `PR title` check fails if it's empty (not needed for dependency update PRs). See [ADR 0015](docs/decisions/0015-release-notes-from-pr.md).
- Never create tags or GitHub Releases by hand, and never edit `CHANGELOG.md` (it only points to GitHub Releases, ADR 0017). The git tag is the version: don't add a `version` to `package.json`.

### Releases: promote acceptance to main, ask the version there

PRs into `acceptance` have no version. A release is one promotion PR from `acceptance` to `main` that carries every PR merged into acceptance since the last release ([ADR 0019](docs/decisions/0019-acceptance-branch-and-promotion.md)). Open one only when Levi asks for a release. **Before opening it, always ask the person which bump it gets, and wait for the answer. Never choose it yourself.** Claude Code: use the `version-bump` skill ([.claude/skills/version-bump/SKILL.md](.claude/skills/version-bump/SKILL.md)); a hook blocks a PR into `main` until its body records the person's choice.

1. Run `pnpm release:suggest`. It prints a suggested bump with a reason, and the versions each option gives on top of the latest release tag.
2. Ask one question with exactly four options: **major**, **minor**, **patch** and **other**. Mark the suggestion as recommended and include its reason. Use your environment's question tool (a decision card or `AskUserQuestion`); otherwise ask in plain text. The person's answer overrules the suggestion. If they choose other, ask the follow-up: an exact version, or no raise.
3. Run `pnpm release:body <major|minor|patch|x.y.z|none> <their name> > body.md`. It writes the Version line (`Version: minor (suggested: patch, chosen by Levi)`), the combined release notes of all included PRs, and the list of PRs.
4. Open the PR with head `acceptance`, base `main`, a title such as `chore(release): v0.14.0`, and that body (with the attribution lines, if any, above it).

Levi merges it with a merge commit. That tags `vX.Y.Z`, publishes a GitHub Release with the promotion's release notes, and deploys production. `other: no raise` merges without a release. The `PR title` check fails a PR into `main` from any other branch than `acceptance`, or without a Version line that names who chose.

### CI and automation

- Required checks: `PR title`, `Branch name` and `CI`. Fix failures; never skip or disable a check or test to get green.
- Pin third-party GitHub Actions to a full commit SHA with the version in a comment, and give workflows least-privilege `permissions`.
- Renovate opens grouped dependency update PRs into `acceptance` on Mondays, only for versions at least 48 hours old. Breaking (major) updates open as draft PRs labelled `breaking`, with a manual test checklist ([ADR 0020](docs/decisions/0020-dependency-updates.md)). Don't merge them; Levi does.
- `pnpm-workspace.yaml` sets `minimumReleaseAge: 2880`, so pnpm installs only versions at least 48 hours old. Never lower or bypass it.
- When a ruleset or workflow job name changes, update `.github/rulesets/` and the docs in the same PR.

## Commands

| Command                             | What it does                                                              |
| ----------------------------------- | ------------------------------------------------------------------------- |
| `pnpm install`                      | Install dependencies                                                      |
| `pnpm dev`                          | Start the dev server at http://localhost:4321                             |
| `pnpm build`                        | Build the static site to `dist/`                                          |
| `pnpm preview`                      | Serve `dist/` locally                                                     |
| `pnpm typecheck`                    | `astro check` (TypeScript and Astro files)                                |
| `pnpm lint`                         | ESLint and Stylelint                                                      |
| `pnpm format` / `pnpm format:check` | Format with Prettier / check formatting                                   |
| `pnpm test`                         | Unit tests (Vitest)                                                       |
| `pnpm linkcheck`                    | Check internal links in `dist/` (run after `pnpm build`)                  |
| `pnpm test:e2e`                     | End-to-end and accessibility tests (Playwright with axe), against `dist/` |
| `pnpm check`                        | All of the above, in CI order                                             |
| `pnpm release:suggest`              | Suggest the version bump for promoting `acceptance` to `main`             |
| `pnpm release:body <choice> <name>` | Write the promotion PR body: Version line, combined release notes         |

The first time, install the Playwright browser with `pnpm exec playwright install chromium`.
