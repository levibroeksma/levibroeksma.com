# v1 launch checklist

What has to be true before levibroeksma.com goes live as version 1.0.0, and the order to do it in. Agreed with Levi on 2026-12-06.

Tick items off in the PR that completes them. An item marked **blocker** stops the launch. Everything else should be done, but can move to just after launch if it's the only thing left.

## Scope

v1 is:

- the homepage with rewritten copy in Dutch and English
- a working contact form
- a CV page with a downloadable PDF
- a projects page with one showcased project, Darts Analytics
- a privacy page
- the country-based language redirect at `/`

These come after v1: the AI and agentic development at scale section, analytics, more projects, and a blog.

## Dependencies handled elsewhere

These are worked on outside this checklist. Launch waits for them.

- [ ] **Blocker.** Acceptance branch workflow: every PR goes into `acceptance`, and a promotion PR to `main` carries the release ([ADR 0019](decisions/0019-acceptance-branch-and-promotion.md), PR #44).
- [ ] **Blocker.** Domain moved to Cloudflare (free tier), with `acc.levibroeksma.com` deployed from `acceptance` behind Access (PR #45).
- [ ] **Blocker.** Darts Analytics showcase brief. The live app is behind a login, so the brief decides how to present it. It feeds the projects page design.
- [x] Dependency updates through Renovate into `acceptance` ([ADR 0020](decisions/0020-dependency-updates.md)).

## Content

- [ ] **Blocker.** Rewrite the copy section by section with Levi, in Dutch and English, going back and forth until he's satisfied. Covers hero, about, experience, stack, projects, contact, footer, the 404 page, and every page title and meta description.
- [ ] **Blocker.** Homepage projects carousel: Darts Analytics, followed by a "more coming soon" card. All placeholder projects are removed.
- [ ] **Blocker.** Every page and UI string exists in both languages, with matching `hreflang` pairs.

## Pages

Design comes first, so each page gets a design that Levi approves before it is built.

- [ ] **Blocker.** CV page at `/nl/cv/` and `/en/cv/`, print-ready, with a download link for the PDF generated at build time ([ADR 0005](decisions/0005-cv-pdf.md)). The hero's CV button links to it.
- [ ] **Blocker.** Projects master page, in both languages.
- [ ] **Blocker.** Darts Analytics project page, from the showcase brief.
- [ ] **Blocker.** Privacy page in both languages, linked from the footer and the contact form. It covers what the contact form sends and that nothing is stored, Turnstile, the language cookie, Cloudflare's own logs, and that there is no analytics.
- [ ] 404 page reviewed with the new copy, in both languages.

## Contact form

[ADR 0004](decisions/0004-contact-form.md): Worker endpoint, Turnstile, honeypot, Email Routing.

- [ ] **Blocker.** `POST /api/contact` on the Worker, with server-side validation, Turnstile verification and a honeypot. It sends to levi@broeksma.nl with the visitor's address in `Reply-To`. Needs Email Routing, so it waits for the domain move.
- [ ] **Blocker.** Works without JavaScript, and with fetch when JavaScript is available.
- [ ] **Blocker.** When sending fails, the form says to try again. When it keeps failing, it points to Levi's LinkedIn, with a link.
- [ ] Turnstile secret stored as a Worker secret, never in the repo.
- [ ] Cloudflare rate limiting rule on `/api/contact` (the free plan includes one rule).
- [ ] Tested end to end on acceptance: a real message arrives, and `Reply-To` works.

## Language

- [ ] **Blocker.** `/` redirects by country as in [ADR 0003](decisions/0003-i18n-routing.md): NL, BE or unknown go to Dutch, everything else to English. A `lang` cookie set by the language switcher overrides the country. Verify on acceptance from NL and from abroad (VPN).

## SEO and sharing

- [ ] **Blocker.** Sitemap with `hreflang` alternates for every page, referenced from `robots.txt`.
- [ ] **Blocker.** A unique title and meta description for every page in each language.
- [ ] **Blocker.** Canonical URLs on the apex domain with trailing slashes. `www` redirects to the apex with a 301 (domain move).
- [ ] **Blocker.** Social preview image for every page, generated at build time from one approved template, with `og:` and `twitter:` tags. Check the result in LinkedIn's Post Inspector.
- [ ] **Blocker.** Favicon set: SVG icon, `favicon.ico` fallback, Apple touch icon and web manifest. Design first.
- [ ] `Person` structured data (name, job title, URL, LinkedIn and GitHub as `sameAs`) on the homepage and the CV page. `CreativeWork` data on the project page.

## Quality

- [ ] **Blocker.** WCAG 2.2 AA. axe checks run in e2e on every page, in both themes and both languages. A manual pass with only the keyboard and with VoiceOver. Reduced motion respected.
- [ ] **Blocker.** Lighthouse on mobile for every page: 95 or higher on performance, accessibility, best practices and SEO blocks the launch. The target is 100 on all four. Runs in CI against the preview.
- [ ] **Blocker.** Works in the last two versions of Chrome, Edge, Firefox and Safari, including iOS Safari. Checked on a real iPhone and a real Android phone.
- [ ] **Blocker.** Link check passes on every page (`pnpm linkcheck`).
- [ ] No layout shift from fonts or images. Images are served in modern formats at the right sizes.

## Security

- [ ] **Blocker.** Security headers in `public/_headers`: a Content Security Policy that allows Turnstile, `Strict-Transport-Security`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, and `frame-ancestors 'none'`. Test on acceptance first, so the CSP doesn't break the form. HSTS starts without `includeSubDomains` and `preload`, because personal apps on subdomains come later.
- [ ] DNSSEC turned back on at Cloudflare after the nameserver move (domain move).

## Operations

- [ ] **Blocker.** Rollback: a manual workflow that redeploys any earlier release tag to production. Tested once before launch.
- [ ] **Blocker.** A free uptime check on the homepage and the contact endpoint that emails Levi when either is down. The contact check must not send mail.

## Launch day

In this order:

1. [ ] Every blocker above is ticked and verified on `acc.levibroeksma.com`.
2. [ ] Remove noindex: the `X-Robots-Tag` header, the robots meta tag, and `Disallow: /` in `robots.txt`, which now allows everything and links the sitemap.
3. [ ] Connect the production Worker to `levibroeksma.com` and `www`, and remove Access from production only. Acceptance keeps it.
4. [ ] Promotion PR from `acceptance` to `main` with version `other: 1.0.0`. Levi merges.
5. [ ] Smoke test the live site: both languages, the redirect from NL and from abroad, a real contact message, the CV PDF download, social previews, security headers, and Lighthouse.
6. [ ] Turn on the uptime check.
7. [ ] Verify the domain in Google Search Console and Bing Webmaster Tools through a DNS record, and submit the sitemap.
8. [ ] Update the website link on LinkedIn and GitHub.

## After launch

- [ ] Watch Search Console for crawl and indexing errors in the first weeks.
- [ ] Re-run Lighthouse on the live domain and work towards 100.
- [ ] Next: the AI and agentic development section, and privacy-friendly analytics (update the privacy page first).

## Order of work

1. **Dependencies.** Acceptance workflow, domain move and `acc.levibroeksma.com`, and the Darts Analytics brief. These are running in parallel now.
2. **Plumbing that needs no new design or copy.** Verify the language redirect and cookie, security headers, sitemap and meta plumbing, the rollback workflow, and Lighthouse CI on every page. These can start right away on `acceptance`.
3. **Design.** CV page, projects master page, project page, privacy page, social image template and favicon. Each one is approved by Levi before it's built.
4. **Copy rewrite.** Section by section with Levi. It can run alongside steps 3 and 5, but must be done before step 6. Page titles and meta descriptions come last.
5. **Build.** Contact form handler (once Email Routing is active), CV page and PDF, privacy page, projects and Darts Analytics pages, homepage carousel update, social images, structured data.
6. **Acceptance pass.** Accessibility, Lighthouse, browsers and real phones, and a full content read-through in both languages.
7. **Launch day**, then **after launch**.
