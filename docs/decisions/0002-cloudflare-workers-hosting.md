# 0002. Host on Cloudflare Workers with static assets

- **Status:** Accepted
- **Date:** 2026-12-02

## Context

Levi wants Cloudflare and the free tier only. The site needs two small dynamic features: a country-based language redirect and a contact form endpoint.

## Decision

Deploy as a single Cloudflare Worker with static assets. The Worker runs only for `/` and `/api/*` (`run_worker_first`). All other paths are served from the asset store. Point the domain's nameservers (registered at mijndomein.nl) to Cloudflare.

## Consequences

- One deployable unit for the static site and the API.
- Static requests don't count toward Worker invocation limits.
- `request.cf.country` is available for the language redirect.
- Moving nameservers to Cloudflare is a one-time manual step for Levi. Any existing DNS records, such as mail, must be copied first.

## Alternatives considered

- **Cloudflare Pages with Functions:** works, but Cloudflare now steers new projects to Workers with static assets.
- **Netlify or Vercel:** not Levi's preference, and their geo features are less flexible on the free tier.
