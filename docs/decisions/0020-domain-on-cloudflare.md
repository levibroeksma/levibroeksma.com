# 0020. levibroeksma.com on Cloudflare, acceptance on acc.

- **Status:** Accepted
- **Date:** 2026-12-06

## Context

The domain is registered at mijndomein.nl and nothing uses it yet. [ADR 0019](0019-acceptance-branch-and-promotion.md) adds an acceptance Worker next to the production Worker. Levi wants the acceptance site on its own hostname, private, and production on the apex from launch. He will later host personal apps on other subdomains, and another app on the same Cloudflare account must stay public.

## Decision

- **DNS on Cloudflare.** The whole zone `levibroeksma.com` moves to Cloudflare on the Free plan; mijndomein.nl stays the registrar and points its nameservers to Cloudflare.
- **Acceptance** is the `acceptance` environment in `wrangler.jsonc` (Worker `levibroeksma-acceptance`) on the Custom Domain `acc.levibroeksma.com`. Its `workers.dev` route is off; version URLs stay on for PR previews.
- **Access.** One Access application for the hostname `acc.levibroeksma.com`, and Access on the `levibroeksma-acceptance` Worker for its version URLs. Same policy as [ADR 0018](0018-private-preview-before-launch.md): Levi's email, one-time PIN. Never account-wide.
- **Production** (`levibroeksma`) keeps its private `workers.dev` address until 1.0.0. That release adds the Custom Domains `levibroeksma.com` (canonical) and `www.levibroeksma.com` with a redirect to the apex, and drops noindex and the login for production.
- **Exact hostnames only.** No wildcard DNS records or routes, so future subdomains stay free.

## Consequences

- The acceptance site has a stable, memorable address.
- Cloudflare creates the DNS records and certificates for each Custom Domain.
- A Custom Domain needs an active zone: this config deploys only once the nameserver change at mijndomein.nl is done.

## Alternatives considered

- **Keep acceptance on workers.dev:** works, but the address is long and tied to the account name.
- **A route with a manual DNS record instead of a Custom Domain:** more setup for the same result.
