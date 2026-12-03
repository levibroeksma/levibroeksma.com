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

   Pull request ──► GitHub Actions: checks, preview deploy
   Release PR merged ──► GitHub Actions: release, astro build,
                         CV PDF (Playwright) ──► wrangler deploy
```

## Components

### Static site (Astro)

- Astro with `output: "static"` and TypeScript in strict mode.
- Pages are rendered to HTML at build time. JavaScript ships only for interactive islands, such as the contact form and the language switcher.
- UI components are Astro components. Vue or React islands are allowed when a component needs client-side state, but are not the default.

### Content

Content lives in Astro **content collections**, with schemas defined in Zod. A wrong field fails the build.

| Collection | Phase | Contents |
| ---------- | ----- | -------- |
| `profile` | 1 | Name, headline, summary, contact links |
| `experience` | 1 | Jobs: role, company, period, highlights |
| `education` | 1 | Degrees, courses, certificates |
| `skills` | 1 | Grouped skills |
| `projects` | 2 | Case studies: Markdown body, images, links, stack |
| `posts` | 3 | Optional blog |

Each entry holds both languages. Short fields use `{ nl, en }` objects. Long-form Markdown, such as project case studies, uses one file per language (`<slug>.nl.md` and `<slug>.en.md`). The build fails if a translation is missing.

### Internationalisation

- Astro's built-in i18n routing, with locales `nl` and `en`, and **both prefixed**: `/nl/...` and `/en/...`.
- The root `/` is the only URL that negotiates language. The Worker handles it:
  1. If the `lang` cookie is set, redirect to that language.
  2. Otherwise, if `request.cf.country` is `NL` or `BE`, or unknown, redirect to `/nl/`.
  3. Otherwise, redirect to `/en/`.
- Redirects are `302` with `Vary: Cookie`, so caches don't store one visitor's language for everyone.
- The language switcher sets the `lang` cookie and links to the same page in the other language.
- Every page has `hreflang` alternates for `nl`, `en`, and `x-default` (pointing to `/`), so search engines index both languages.
- UI strings, such as labels and buttons, live in `src/i18n/{nl,en}.ts` with a typed key set.

See [ADR 0003](decisions/0003-i18n-routing.md).

### Worker

A single Cloudflare Worker with static assets. `run_worker_first` is limited to `/` and `/api/*`, so every other request is served straight from the asset store without running code.

Routes:

| Route | Behaviour |
| ----- | --------- |
| `GET /` | Language redirect (see above) |
| `POST /api/contact` | Validate input, verify the Turnstile token, send the email, return JSON |
| everything else | Static assets, with a custom 404 page |

### Contact form

- A progressively enhanced HTML form. It works without JavaScript through a normal POST and redirect, and is enhanced with fetch for inline feedback.
- Spam protection: Cloudflare Turnstile, plus a honeypot field and server-side validation.
- Delivery: Cloudflare Email Routing's `send_email` binding, sending to Levi's verified destination address. The visitor's address goes in `Reply-To`.
- No form data is stored.

See [ADR 0004](decisions/0004-contact-form.md).

### CV PDF

- A print-optimised `/nl/cv` and `/en/cv` page, built from the same content collections as the rest of the site.
- After `astro build`, a Playwright script opens these pages and prints them to `dist/cv/levi-broeksma-cv-{nl,en}.pdf`.
- The PDF is regenerated on every deploy, so it always matches the site.

See [ADR 0005](decisions/0005-cv-pdf.md).

### Design system

- Design tokens (colour, type, spacing, radius, motion) as CSS custom properties in `src/styles/tokens.css`, with light and dark themes.
- Components are built on top of the tokens. Whether to use a utility framework such as Tailwind is decided when the design is made.
- Accessibility target: WCAG 2.2 AA. This includes visible focus states, `prefers-reduced-motion` support, and sufficient contrast in both themes.

### Analytics

Cloudflare Web Analytics. It is cookieless, so no consent banner is needed.

## Build and deploy

- **Package manager:** pnpm. **Runtime:** Node LTS.
- **Pull requests:** GitHub Actions checks the PR title and branch name, then runs typecheck, lint, unit tests (Vitest), build, end-to-end and accessibility tests (Playwright with axe), and an internal link check. Each PR gets a preview deploy (`wrangler versions upload`) with its URL posted on the PR.
- **Releases:** release-please keeps a Release PR open with the next version and changelog, derived from Conventional Commit PR titles. Merging it tags the release, publishes a GitHub Release, generates the CV PDFs and deploys with `wrangler deploy`. Merges that are not a release don't deploy.
- The Cloudflare API token is stored as a GitHub secret.
- The build runs in GitHub Actions rather than Cloudflare's own build because the CV PDF needs a headless browser.

See [ADR 0008](decisions/0008-versioning-and-releases.md), [ADR 0009](decisions/0009-git-workflow.md) and [ADR 0010](decisions/0010-ci-and-automation.md).

## Domain and DNS

- The domain stays registered at mijndomein.nl.
- Nameservers point to Cloudflare. This is required for an apex-domain Worker route and for Email Routing.
- `www` redirects to the apex domain.

## Planned repository layout

```
.
├── .github/               # Workflows, templates, Dependabot, rulesets
├── AGENTS.md              # Instructions for coding agents
├── CHANGELOG.md           # Generated by release-please
├── README.md
├── docs/                  # Goals, architecture, decisions
├── src/
│   ├── content/           # Content collections (CV, projects)
│   ├── content.config.ts  # Collection schemas
│   ├── i18n/              # UI strings per locale
│   ├── components/
│   ├── layouts/
│   ├── pages/
│   │   ├── nl/
│   │   └── en/
│   └── styles/            # Tokens and global styles
├── worker/                # Cloudflare Worker (redirect, contact API)
├── scripts/               # Build scripts, such as the CV PDF
├── tests/                 # Unit and end-to-end tests
├── astro.config.mjs
└── wrangler.jsonc
```
