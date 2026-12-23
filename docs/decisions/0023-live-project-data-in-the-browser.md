# 0023. Live project data refreshed in the browser

- **Status:** Accepted
- **Date:** 2026-12-23

## Context

[ADR 0022](0022-live-project-data.md) reads the Dart Analytics release and game-mode count only at build time. The acceptance site was last built on 16 December and still showed v0.242.2, while the app was at v0.258.0 with many new game modes. Levi wants the card and the case study to always show the current state of the public repository.

## Decision

- The build still reads the data, so the first render and visitors without JavaScript get recent values (ADR 0022 stays in force for this part).
- In the browser, `src/lib/livePolling.ts` reads the same sources again when the page opens, then every five minutes while the tab is visible. A hidden tab doesn't poll; when it becomes visible and five minutes have passed, it reads at once.
- It reads `api.github.com/repos/{owner}/{name}/releases/latest` without a token and the metric file from `raw.githubusercontent.com`; both allow cross-origin requests. Requests send the last `ETag`, so an unchanged release answers `304`, which doesn't count against GitHub's limit of 60 requests an hour per visitor IP.
- Elements that can change carry `data-live-*` attributes under a `data-live-repository` root: the version, the release date, the live numbers, the "+N" game modes tag, the board threads and the "updated" date. A failed or rate-limited request changes nothing on the page.

## Consequences

- Visitors see a new release or game mode within about five minutes, without a deploy. The daily rebuild is no longer needed.
- The card and the case study ship a small script. Without JavaScript they show the build values.
- The rule that picks the board segment runs in the browser too (`src/lib/dartboard.ts`), so a new number moves its thread.

## Alternatives considered

- Scheduled rebuild: deploys without a release and still lags up to a day.
- A proxy endpoint in the Worker with caching: fewer GitHub requests, but adds Worker code for a rate limit that visitors are unlikely to reach.
