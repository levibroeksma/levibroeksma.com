# 0018. Private preview on workers.dev before launch

- **Status:** Accepted
- **Date:** 2026-12-04

## Context

The homepage is built, but the copy is still placeholder. Levi wants a live dev and acceptance environment now, without linking levibroeksma.com. The preview must not be public or indexed by search engines.

## Decision

- Deploy the Worker from [ADR 0002](0002-cloudflare-workers-hosting.md) to its `workers.dev` address only. Add no route or custom domain until launch.
- A merge to `main` with a new version deploys it there ([ADR 0014](0014-release-on-merge.md)). That address is the acceptance environment.
- Every PR uploads a Worker version with the alias `pr-<number>` and links its preview URL on the PR ([ADR 0010](0010-ci-and-automation.md)).
- Cloudflare Access (Zero Trust free plan) protects all traffic to this Worker only, previews included. Other Workers on the account stay public. Only email addresses that Levi allows can sign in, with a one-time PIN.
- Until launch, every static response sends `X-Robots-Tag: noindex, nofollow` (`public/_headers`), and `robots.txt` disallows all crawlers.
- Without the Cloudflare secrets, the deploy and preview jobs skip with a notice, so forks and Dependabot PRs still pass.
- The release that links the domain is 1.0.0. It removes `public/_headers` and replaces `robots.txt`, adds the route, and changes or removes the Access policy.

## Consequences

- Levi can review every release and every PR on a real Cloudflare deployment, also from a phone.
- Placeholder content is behind a login and is not indexed.
- Levi adds two GitHub secrets (`CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`) reserves the Worker name in the dashboard, and turns on Access for that Worker once.
- Each person who reviews a preview needs an allowed email address.

## Alternatives considered

- **noindex only, open link:** less setup, but anyone with the link sees placeholder content.
- **A separate preview Worker:** two Workers to keep in sync, and nothing to gain while the production Worker has no route.
- **Netlify, Vercel or GitHub Pages:** no Worker for the language redirect and the contact form, and against ADR 0002.
