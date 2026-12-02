# 0003. Prefixed locales with a country-based root redirect

- **Status:** Proposed (awaiting Levi's confirmation)
- **Date:** 2026-12-02

## Context

The site is in Dutch and English. Dutch must be the default, but visitors outside the Netherlands and Belgium should get English. Search engines must still be able to index both languages. Googlebot mostly crawls from the US, so redirecting by country on content URLs could hide the Dutch pages from search.

## Decision

- Prefix both locales: `/nl/...` and `/en/...`.
- Only the root `/` negotiates language, in the Worker: a `lang` cookie wins. Otherwise, `NL`, `BE` or an unknown country go to `/nl/`, and anything else goes to `/en/`. The redirect is `302` with `Vary: Cookie`.
- The language switcher sets the `lang` cookie.
- Every page declares `hreflang` alternates for `nl`, `en`, and `x-default` (pointing to `/`).

## Consequences

- Both languages have stable URLs that crawlers can reach directly.
- Dutch is the fallback for anyone not clearly outside NL or BE.
- Dutch URLs are slightly longer than they would be without a prefix.

## Alternatives considered

- **Dutch at `/`, English at `/en/`, with a geo redirect:** crawlers outside NL would be redirected away from the Dutch pages.
- **Dutch at `/`, with an English banner for foreign visitors:** safe for SEO, but doesn't switch automatically as requested.
- **`Accept-Language` instead of country:** arguably more accurate, but Levi asked for location. This could be added as a tie-breaker later.
