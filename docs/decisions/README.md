# Architecture decision records

Each significant decision is recorded as a short ADR. To record a new one, copy [template.md](template.md), give it the next number, and add it to the table. Don't rewrite an accepted ADR. If a decision changes, add a new ADR and mark the old one `Superseded by NNNN`.

| ADR | Title | Status |
| --- | ----- | ------ |
| [0001](0001-astro-static-site.md) | Astro static site with content collections | Accepted |
| [0002](0002-cloudflare-workers-hosting.md) | Host on Cloudflare Workers with static assets | Accepted |
| [0003](0003-i18n-routing.md) | Prefixed locales with a country-based root redirect | Proposed |
| [0004](0004-contact-form.md) | Contact form via Worker, Turnstile and Email Routing | Accepted |
| [0005](0005-cv-pdf.md) | Generate the CV PDF from the site with Playwright | Accepted |
| [0006](0006-ci-cd.md) | Build and deploy from GitHub Actions | Accepted |
| [0007](0007-agents-md.md) | AGENTS.md as the single agent-instructions file | Accepted |
