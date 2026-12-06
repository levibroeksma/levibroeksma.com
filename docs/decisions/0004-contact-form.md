# 0004. Contact form via Worker, Turnstile and Email Routing

- **Status:** Accepted
- **Date:** 2026-12-02

## Context

Recruiters need to contact Levi directly from the site. The form must be free, resistant to spam, and must not store personal data.

## Decision

- An HTML form that posts to `POST /api/contact` on the Worker. It works without JavaScript, and is enhanced with fetch when JavaScript is available.
- Spam protection: Cloudflare Turnstile, a honeypot field, and server-side validation of length and format.
- Delivery: the Cloudflare Email Routing `send_email` binding, sending to Levi's verified destination address. The visitor's address goes in `Reply-To`.
- Nothing is persisted.

## Consequences

- No third-party services or costs.
- Requires Email Routing to be enabled on the domain, which requires Cloudflare nameservers (see [0002](0002-cloudflare-workers-hosting.md)).
- `send_email` can only send to verified addresses. That's fine here, because it only ever sends to Levi.
- The Turnstile secret is stored as a Worker secret.

## Alternatives considered

- **`mailto:` link only:** exposes the address to scrapers and gives a worse experience on desktop.
- **Formspree, Resend or similar:** an extra account and free-tier limits for no real benefit.

## Update 2026-12-06: how it is built

- **Sending** uses Cloudflare Email Service's `send_email` binding from `contact@levibroeksma.com`. On the free plan it sends only to verified destination addresses, which is all the form needs.
- **Rate limit:** the Workers rate limiting binding allows 3 posts per minute per visitor IP. A WAF rate limiting rule (the free plan has one) is a launch item.
- **Turnstile** loads when the visitor first focuses the form, in `interaction-only` mode, so most visitors never see it. The site key is public and lives in `src/lib/turnstile.ts`; the secret is the Worker secret `TURNSTILE_SECRET_KEY`.
- **JavaScript is required to send.** Turnstile cannot run without it, so a form without JavaScript cannot prove it is not a bot. Without JavaScript the form shows a note with a LinkedIn link, and a plain POST is redirected back to the form. This is the one exception to "forms work without JavaScript" in AGENTS.md.
- After a failed send the form asks to try again. After a second failure in a row it points to LinkedIn.
