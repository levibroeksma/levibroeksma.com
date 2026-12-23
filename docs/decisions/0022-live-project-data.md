# 0022. Live project data from GitHub at build time

- **Status:** Accepted, amended by [0023](0023-live-project-data-in-the-browser.md)
- **Date:** 2026-12-16

## Context

The Dart Analytics card and case study showed numbers written in the content, such as "18 game modes". The app changes every day, and the real count was already 33. Levi wants the version, a changelog link and these details to stay correct without manual edits. The site is static ([ADR 0001](0001-astro-static-site.md)), and the live app is private behind a login.

## Decision

- The build reads the data from the public repository on GitHub: the latest release (`api.github.com/repos/{owner}/{name}/releases/latest`) and named metrics read from a source file (`raw.githubusercontent.com`). `src/lib/liveData.ts` holds the requests and the metric readers; the first metric is `gameModes`, the entries of `GAME_CARDS` in Dart Analytics.
- Content marks which numbers are live (`live: "gameModes"` on a stat and on the game modes card) and keeps a fallback value. If GitHub can't be reached in 5 seconds, or a file has changed shape, the build uses the fallback and hides the version label, the release date and the "live from the repo" note. The build never fails because of it.
- The changelog link points to `releases/latest`, so it stays correct between builds.
- Builds in GitHub Actions pass `GITHUB_TOKEN`, because unauthenticated API requests share a low rate limit per IP address.
- The data is as new as the last build. Every deploy refreshes it.

## Consequences

- Numbers can change between two builds without a content change. Tests check the logic, not the values.
- A rename of the source file or of `GAME_CARDS` in Dart Analytics makes the site fall back to the content value until `liveMetrics` is updated. The build log shows a `liveData` warning.
- Freshness depends on how often the site is built. A scheduled rebuild can be added later.

## Alternatives considered

- Fetch in the browser: needs JavaScript, shows the fallback first, and every visitor uses the GitHub rate limit.
- A stats JSON file published by Dart Analytics: cleaner contract, but needs a change and a release process in the other repository. It can replace the file reader later.
- Hard-coded numbers: the current state, already wrong.
