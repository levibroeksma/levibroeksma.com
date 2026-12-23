# Architecture

## Overview

```
                    Visitor
                       │
                       ▼
          ┌──────────────────────────┐
          │   Cloudflare (DNS, CDN)  │
          └────────────┬─────────────┘
                       ▼
          ┌──────────────────────────┐
          │  Cloudflare Worker       │
          │  - GET /  → language     │
          │    redirect (country)    │
          │  - POST /api/contact     │──► Turnstile check
          │                          │──► Email to Levi's inbox
          │  everything else ───────►│──► Static assets (Astro build)
          └──────────────────────────┘

   Pull request into acceptance ──► GitHub Actions: checks, preview deploy
   PR merged into acceptance ──► wrangler deploy --env acceptance
   Promotion acceptance → main ──► GitHub Actions: release, astro build,
                         CV PDF (Playwright) ──► wrangler deploy
```

## Components

### Static site (Astro)

- Astro with `output: "static"` and TypeScript in strict mode.
- Pages are rendered to HTML at build time. JavaScript ships only for interactive islands, such as the contact form and the language switcher.
- UI components are Astro components. Vue or React islands are allowed when a component needs client-side state, but are not the default.

### Content

Content lives in Astro **content collections**, with schemas defined in Zod. A wrong field fails the build.

| Collection    | Phase | Contents                                                                                  |
| ------------- | ----- | ----------------------------------------------------------------------------------------- |
| `profile`     | 1     | Name, headline, summary, contact links                                                    |
| `experience`  | 1     | Jobs: role, company, period, highlights                                                   |
| `education`   | 1     | Degrees, courses, certificates                                                            |
| `skills`      | 1     | Grouped skills                                                                            |
| `projects`    | 2     | Project cards (`projects.json`); `caseStudy: true` links a card to its case study         |
| `caseStudies` | 2     | Structured case study pages (`case-studies.json`), rendered at `/{locale}/projects/{id}/` |
| `posts`       | 3     | Optional blog                                                                             |

Each entry holds both languages. Short fields use `{ nl, en }` objects. Case studies are structured JSON, because their layout is made of fixed blocks (stats, chapters, features, roadmap) rather than free prose. Long-form Markdown, such as blog posts, uses one file per language (`<slug>.nl.md` and `<slug>.en.md`). The build fails if a translation is missing.

Some project details are live: at build time the site reads the latest release and named metrics (such as the number of game modes) from the project's public GitHub repository, with the content value as fallback ([ADR 0022](decisions/0022-live-project-data.md)). In the browser the same data is read again on page load and every five minutes while the tab is visible ([ADR 0023](decisions/0023-live-project-data-in-the-browser.md)).

### Internationalisation

- Astro's built-in i18n routing, with locales `nl` and `en`, and **both prefixed**: `/nl/...` and `/en/...`.
- Pages are written once, in `src/pages/[locale]/`, and generated for both locales with `getStaticPaths`. URLs always end with a slash.
- The root `/` is the only URL that negotiates language. The Worker handles it:
  1. If the `lang` cookie is set, redirect to that language.
  2. Otherwise, if `request.cf.country` is `NL` or `BE`, or unknown, redirect to `/nl/`.
  3. Otherwise, redirect to `/en/`.
- Redirects are `302` with `Vary: Cookie`, so caches don't store one visitor's language for everyone.
- A language switcher links to the same page in the other language and sets the `lang` cookie. It is built after the design system.
- Without the Worker (local development, `astro preview`), `src/pages/index.astro` redirects `/` to `/nl/`.
- Every page has `hreflang` alternates for `nl`, `en`, and `x-default` (pointing to `/`), so search engines index both languages.
- UI strings, such as labels and buttons, live in `src/i18n/{nl,en}.ts`. The Dutch file defines the key set, and the typecheck fails if the English file misses a key. Helpers for paths and translations are in `src/i18n/index.ts`.
- Each locale has its own `404.html` (`/nl/404.html`, `/en/404.html`), plus a root `404.html` for other URLs.

See [ADR 0003](decisions/0003-i18n-routing.md).

### Worker

A single Cloudflare Worker with static assets. `run_worker_first` is limited to `/` and `/api/*`, so every other request is served straight from the asset store without running code.

Routes:

| Route               | Behaviour                                                               |
| ------------------- | ----------------------------------------------------------------------- |
| `GET /`             | Language redirect (see above)                                           |
| `POST /api/contact` | Validate input, verify the Turnstile token, send the email, return JSON |
| everything else     | Static assets, with a custom 404 page                                   |

### Contact form

- An HTML form that posts with fetch and shows the result inline. Turnstile needs JavaScript, so without it the form shows a LinkedIn link instead, and a plain POST redirects back to the form.
- Spam protection: Cloudflare Turnstile (loaded on first focus, `interaction-only`), a honeypot field, server-side validation, and a rate limit of 3 posts per minute per IP.
- Delivery: Cloudflare Email Service's `send_email` binding, from `contact@levibroeksma.com` to Levi's verified destination address. The visitor's address goes in `Reply-To`.
- No form data is stored.

See [ADR 0004](decisions/0004-contact-form.md).

### CV PDF

- A print-optimised `/nl/cv` and `/en/cv` page, built from the same content collections as the rest of the site.
- After `astro build`, a Playwright script opens these pages and prints them to `dist/cv/levi-broeksma-cv-{nl,en}.pdf`.
- The PDF is regenerated on every deploy, so it always matches the site.

See [ADR 0005](decisions/0005-cv-pdf.md).

### Design system

- Design leads the code: each part is designed and approved before it is built. The first approved part is the menu bar and hero ("Blended portrait", 2026-12-03).
- Design tokens (colour, type, spacing, radius, effects) are CSS custom properties in `src/styles/tokens.css`, with equal light and dark themes via `light-dark()`. `src/styles/global.css` holds fonts, tokens and the document base, and is imported by `BaseLayout`.
- Components use scoped `<style>` blocks built on the tokens. No utility framework. Stylelint rejects hard-coded colours outside `tokens.css`.
- Fonts (Instrument Serif, Outfit, Geist Mono) are self-hosted via Fontsource.
- Tokens, rules and component specs: [docs/design-system.md](design-system.md).
- Accessibility target: WCAG 2.2 AA. This includes visible focus states, `prefers-reduced-motion` support, and sufficient contrast in both themes. axe already checks every page template in both languages.

See [ADR 0012](decisions/0012-design-system-foundations.md).

### Analytics

Cloudflare Web Analytics. It is cookieless, so no consent banner is needed.

## Build and deploy

- **Package manager:** pnpm. **Runtime:** Node LTS.
- **Pull requests:** GitHub Actions checks the PR title, target branch and branch name, then the `CI` job runs `pnpm check`: typecheck (`astro check`), lint (ESLint and Stylelint), format check (Prettier), unit tests (Vitest), build, an internal link check (`scripts/check-links.mjs`), and end-to-end and accessibility tests (Playwright with axe). The `Preview deploy` job (`.github/workflows/preview.yml`) uploads a Worker version with the alias `pr-<number>` (`wrangler versions upload`) and links its preview URL on the PR.
- **Acceptance:** every PR targets the `acceptance` branch. A merge there deploys the acceptance Worker (`.github/workflows/acceptance.yml`, `wrangler deploy --env acceptance`). PR previews are versions of that Worker.
- **Releases:** `main` only changes by a promotion PR from `acceptance`, merged with a merge commit. Its body has the person's version choice and the combined release notes of the included PRs (`scripts/promote.mjs`, `scripts/release-notes.mjs`). The release workflow raises the latest `vX.Y.Z` tag by that choice, tags the merge, publishes a GitHub Release with those notes, and deploys production with `wrangler deploy`. `package.json` has no version; the tag is the version. The CV PDF step is added with the CV page. See [ADR 0019](decisions/0019-acceptance-branch-and-promotion.md).
- `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` are GitHub secrets. Without them, the deploy and preview jobs skip with a notice.
- Before launch, the Worker runs only on its `workers.dev` address, behind Cloudflare Access, and every page sends `X-Robots-Tag: noindex, nofollow` (`public/_headers`). `robots.txt` disallows all crawlers. See [ADR 0018](decisions/0018-private-preview-before-launch.md).
- The build runs in GitHub Actions rather than Cloudflare's own build because the CV PDF needs a headless browser.

See [ADR 0009](decisions/0009-git-workflow.md), [ADR 0010](decisions/0010-ci-and-automation.md) and [ADR 0019](decisions/0019-acceptance-branch-and-promotion.md).

## Domain and DNS

Not linked yet. The domain is linked in the 1.0.0 release ([ADR 0018](decisions/0018-private-preview-before-launch.md)).

- The domain stays registered at mijndomein.nl.
- Nameservers point to Cloudflare. This is required for an apex-domain Worker route and for Email Routing.
- `www` redirects to the apex domain.

## Repository layout

```
.
├── .github/               # Workflows, templates, Renovate, rulesets
├── AGENTS.md              # Instructions for coding agents
├── CHANGELOG.md           # Points to GitHub Releases (ADR 0017)
├── README.md
├── docs/                  # Goals, architecture, design system, decisions
├── src/
│   ├── assets/            # Images optimised at build time, such as the portrait
│   ├── content/           # Content collections (profile, about, cv, stack, projects)
│   ├── content.config.ts  # Collection schemas
│   ├── i18n/              # UI strings per locale
│   ├── components/        # Built from docs/design-system.md
│   ├── layouts/
│   ├── lib/               # Small helpers, such as years of experience and the theme
│   ├── pages/
│   │   ├── index.astro    # `/` fallback redirect (the Worker handles `/` in production)
│   │   ├── 404.astro
│   │   └── [locale]/      # Every page, generated for nl and en
│   └── styles/            # tokens.css and global.css
├── worker/                # Cloudflare Worker (language redirect, contact API)
├── scripts/               # Build scripts, such as the CV PDF
├── tests/
│   ├── unit/              # Vitest
│   └── e2e/               # Playwright with axe
├── astro.config.mjs
└── wrangler.jsonc
```
