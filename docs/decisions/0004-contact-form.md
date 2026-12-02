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
