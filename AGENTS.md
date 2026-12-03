# AGENTS.md

Instructions for coding agents (Claude Code and others) working on this repository. This is the single source of agent instructions. **Do not add a `CLAUDE.md`**: Claude Code reads this file only when no `CLAUDE.md` exists (see [ADR 0007](docs/decisions/0007-agents-md.md)).

## Project

levibroeksma.com is Levi Broeksma's bilingual (Dutch and English) portfolio: an online CV and contact form now, with project showcases next. Read these before making changes:

- [docs/goals.md](docs/goals.md): purpose, audience, scope, and non-goals
- [docs/architecture.md](docs/architecture.md): how the site is built
- [docs/design-system.md](docs/design-system.md): tokens, typography, effects and component specs. Build components from it.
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
- Ship as little client-side JavaScript as possible. Forms must work without JavaScript.
- Design leads the code. Don't build components or add styling, colours, fonts or other design values that aren't in the agreed design system.
- Use design tokens (`src/styles/tokens.css`) for colour, spacing, type, and similar values. Don't hard-code those values. Style components with scoped `<style>` blocks; no utility framework (see [ADR 0012](docs/decisions/0012-design-system-foundations.md)).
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
- Never push to `main`. All changes go through a pull request.
- **Only Levi merges.** Never merge a PR, never enable auto-merge, and never merge or edit the Release PR.

### Branches

- Name every branch `<type>/<short-kebab-description>`, optionally with an issue number: `feat/contact-form`, `fix/12-nl-date-format`, `docs/adr-preview-deploys`.
- `<type>` is one of the Conventional Commit types below. Lowercase letters, digits and hyphens only.
- Don't use tool-generated names such as `claude/…`. If your environment suggests or checks out such a branch, create a correctly named branch from the latest `main` instead and push that. This rule is Levi's standing permission to do so.
- A `Branch name` check fails the PR otherwise. See [ADR 0009](docs/decisions/0009-git-workflow.md).

### Commits, PR titles and versions

- PRs are squash-merged, so **the PR title becomes the commit on `main`** and decides the next version. It must be a Conventional Commit: `type(scope): summary`, with an imperative, lowercase summary and no trailing period. A `PR title` check enforces it.
- Types (see [ADR 0009](docs/decisions/0009-git-workflow.md)):

  | Type                                               | Use for                                                  |
  | -------------------------------------------------- | -------------------------------------------------------- |
  | `feat`                                             | New section, feature, content type or project case study |
  | `fix`                                              | Bug fixes, content corrections and updates               |
  | `perf`                                             | Performance improvements                                 |
  | `refactor`, `style`, `test`, `docs`, `build`, `ci` | Everything that doesn't change what visitors get         |
  | `chore`                                            | Only when the answer is "other: no raise" (see below)    |
  | `revert`                                           | Reverting an earlier change                              |

- Mark breaking changes (redesign, changed URLs) with `!`: `feat(i18n)!: rename /en/work to /en/projects`.
- Common scopes: `content`, `i18n`, `cv`, `contact`, `worker`, `design`, `deps`.
- Write branch commits in the same format (`.gitmessage`), small and focused, with a body that explains why.
- Fill in the PR body from `.github/pull_request_template.md`, and link the issue with `Closes #N`.
- Never edit `version` in `package.json`, `.release-please-manifest.json`, `CHANGELOG.md` or tags. release-please owns them.

### Version bump: ask before every PR

Every merged PR raises the version ([ADR 0013](docs/decisions/0013-version-bump-per-pr.md)). **Before opening a PR, always ask the person which bump it gets, and wait for the answer. Never choose it yourself.** Claude Code: use the `version-bump` skill ([.claude/skills/version-bump/SKILL.md](.claude/skills/version-bump/SKILL.md)); a hook blocks PR creation until the PR body records the person's choice.

1. Run `pnpm bump:suggest`. It prints a suggested bump with a reason, and the versions each option gives.
2. Ask one question with exactly four options: **major**, **minor**, **patch** and **other**. Mark the suggestion as recommended and include its reason. Use your environment's question tool (a decision card or `AskUserQuestion`); otherwise ask in plain text. The person's answer overrules the suggestion.
3. Apply the answer:

   | Answer | PR title                                        | Extra                                                                                                                                                                   |
   | ------ | ----------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
   | major  | `!` after the type or scope (`feat!: …`)        | Explain what breaks in the PR body                                                                                                                                      |
   | minor  | type `feat`                                     |                                                                                                                                                                         |
   | patch  | any type except `feat` and `chore`, without `!` |                                                                                                                                                                         |
   | other  | any type, or `chore` for no raise               | Ask a follow-up: an exact version, or no raise. For an exact version, add `Release-As: x.y.z` to the PR body and as a commit footer. For no raise, use the `chore` type |

4. Fill in the `Version:` line of the PR template with who chose it, for example `Version: minor (suggested: patch, chosen by Levi)`. The `PR title` check fails if the line is missing, doesn't name who chose it, or doesn't match the title.

If the answer doesn't fit the type that describes the change (minor for a docs-only PR, for example), say so and offer "other" with an exact version rather than mislabelling the change. Never use `chore` unless the answer was "other: no raise".

- Production deploys only happen when Levi merges the Release PR.

### CI and automation

- Required checks: `PR title`, `Branch name` and `CI`. Fix failures; never skip or disable a check or test to get green.
- Pin third-party GitHub Actions to a full commit SHA with the version in a comment, and give workflows least-privilege `permissions`.
- Dependabot opens grouped update PRs on Mondays. Don't merge them; Levi does.
- When a ruleset or workflow job name changes, update `.github/rulesets/main.json` and the docs in the same PR.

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
| `pnpm bump:suggest`                 | Suggest the version bump for the current branch (ask before every PR)     |

The first time, install the Playwright browser with `pnpm exec playwright install chromium`.
