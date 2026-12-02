# AGENTS.md

Instructions for coding agents (Claude Code and others) working on this repository. This is the single source of agent instructions. **Do not add a `CLAUDE.md`**: Claude Code reads this file only when no `CLAUDE.md` exists (see [ADR 0007](docs/decisions/0007-agents-md.md)).

## Project

levibroeksma.com is Levi Broeksma's bilingual (Dutch and English) portfolio: an online CV and contact form now, with project showcases next. Read these before making changes:

- [docs/goals.md](docs/goals.md): purpose, audience, scope, and non-goals
- [docs/architecture.md](docs/architecture.md): how the site is built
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
- Use design tokens (`src/styles/tokens.css`) for colour, spacing, type, and similar values. Don't hard-code those values.
- Accessibility is required: semantic HTML, WCAG 2.2 AA contrast, visible focus, `prefers-reduced-motion`, and alt text in both languages.
- Free tier only. Don't introduce paid services or dependencies that need an account without an ADR.

### Worker

- Keep the Worker small: language redirect and `/api/*` only. Static pages must not depend on it.
- Secrets (Turnstile, Cloudflare tokens) go in Worker secrets or GitHub secrets. Never commit them.

### Documentation

- When a change affects the architecture, update `docs/architecture.md` in the same change.
- For a significant new decision, add an ADR from `docs/decisions/template.md`.
- Keep `README.md` setup instructions in sync with the actual commands.

### Workflow

- Before considering work done, run the typecheck, lint, tests, and build. The commands will be added here once the project is scaffolded.
- Use small, focused commits with messages that explain why.
- Work on a branch and open a pull request. Don't push to `main`.

## Commands

To be added when the project is scaffolded.
