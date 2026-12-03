# AGENTS.md

Instructions for coding agents (Claude Code and others) working on this repository. This is the single source of agent instructions. **Do not add a `CLAUDE.md`**: Claude Code reads this file only when no `CLAUDE.md` exists (see [ADR 0007](docs/decisions/0007-agents-md.md)).

## Project

levibroeksma.com is Levi Broeksma's bilingual (Dutch and English) portfolio: an online CV and contact form now, with project showcases next. Read these before making changes:

- [docs/goals.md](docs/goals.md): purpose, audience, scope, and non-goals
- [docs/architecture.md](docs/architecture.md): how the site is built
- [docs/decisions/](docs/decisions/README.md): architecture decisions. Follow them. Propose a new ADR rather than silently deviating.

## Stack

Astro (static output, TypeScript strict), content collections with Zod schemas, component-scoped CSS with design tokens, and a Cloudflare Worker with static assets for `/` (language redirect) and `/api/*` (contact form). Builds and deploys run in GitHub Actions. Package manager: pnpm.

## Rules

### Content

- All CV and project content lives in `src/content/` and must match the collection schemas. Never hard-code content in components.
- Every piece of content and every UI string exists in **both `nl` and `en`**. Never add one language without the other. Dutch is the primary language, so write natural Dutch, not a literal translation.
- UI strings go in `src/i18n/{nl,en}.ts`.

### Code

- TypeScript strict. No `any` without a comment explaining why.
- Prefer Astro components. Use a Vue or React island only when client-side state is needed.
- Ship as little client-side JavaScript as possible. Forms must work without JavaScript.
- Accessibility is required: semantic HTML, WCAG 2.2 AA contrast, visible focus, `prefers-reduced-motion`, and alt text in both languages.
- Free tier only. Don't introduce paid services or dependencies that need an account without an ADR.

### Styling

See [ADR 0012](docs/decisions/0012-component-scoped-css.md).

- Style a component in its own scoped style block. Don't add component styles to `src/styles/global.css`, which is only for the reset, base element styles and a few utilities.
- Use design tokens from `src/styles/tokens.css` for colour, type, spacing, borders, radius, shadows, motion and `z-index`. If a value you need has no token, add the token to `tokens.css` (both themes for colours) instead of hard-coding it. Stylelint fails on raw values.
- Use `:global()` only to style slotted or rendered Markdown content.
- Use logical properties (`margin-inline`, `inline-size`) rather than physical ones.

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
- Types and their effect on the version (see [ADR 0008](docs/decisions/0008-versioning-and-releases.md)):

  | Type                                                        | Use for                                                  | Version |
  | ----------------------------------------------------------- | -------------------------------------------------------- | ------- |
  | `feat`                                                      | New section, feature, content type or project case study | minor   |
  | `fix`                                                       | Bug fixes, content corrections and updates               | patch   |
  | `perf`                                                      | Performance improvements                                 | patch   |
  | `refactor`, `style`, `test`, `docs`, `build`, `ci`, `chore` | Everything that doesn't change what visitors get         | none    |
  | `revert`                                                    | Reverting an earlier change                              | patch   |

- Mark breaking changes (redesign, changed URLs) with `!`: `feat(i18n)!: rename /en/work to /en/projects`.
- Common scopes: `content`, `i18n`, `cv`, `contact`, `worker`, `design`, `deps`.
- Write branch commits in the same format (`.gitmessage`), small and focused, with a body that explains why.
- Fill in the PR body from `.github/pull_request_template.md`, and link the issue with `Closes #N`.
- Never edit `version` in `package.json`, `.release-please-manifest.json`, `CHANGELOG.md` or tags. release-please owns them. To force a version, add a `Release-As: x.y.z` line to the PR body.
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

The first time, install the Playwright browser with `pnpm exec playwright install chromium`.
