# 0001. Astro static site with content collections

- **Status:** Accepted
- **Date:** 2026-12-02

## Context

The site is content-first: a CV now, project case studies next, maybe a blog later. It must be fast, easy to index, cheap to host, and easy for Claude Code to edit. Levi already knows Astro, Vue and React.

## Decision

Use Astro with static output and TypeScript in strict mode. Store all content in content collections with Zod schemas. Use Astro components by default, and Vue or React islands only where client-side state is needed.

## Consequences

- Pages are plain HTML at build time, with little JavaScript, which is good for performance and SEO.
- Typed schemas catch content mistakes, including missing translations, at build time.
- Adding projects or posts means adding a collection, not changing the architecture.
- Dynamic behaviour must live in the Worker (see [0002](0002-cloudflare-workers-hosting.md)), not in Astro server routes.

## Alternatives considered

- **Next.js or Nuxt:** more runtime than a content site needs, and heavier on the free tier.
- **Astro in SSR mode with the Cloudflare adapter:** not needed, because only two routes are dynamic.
- **A plain static site generator such as Eleventy:** weaker typing and component model.
