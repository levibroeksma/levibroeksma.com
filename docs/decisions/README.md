# Architecture decision records

Each significant decision is recorded as a short ADR. To record a new one, copy [template.md](template.md), give it the next number, and add it to the table. Don't rewrite an accepted ADR. If a decision changes, add a new ADR and mark the old one `Superseded by NNNN`.

| ADR                                              | Title                                                          | Status                      |
| ------------------------------------------------ | -------------------------------------------------------------- | --------------------------- |
| [0001](0001-astro-static-site.md)                | Astro static site with content collections                     | Accepted                    |
| [0002](0002-cloudflare-workers-hosting.md)       | Host on Cloudflare Workers with static assets                  | Accepted                    |
| [0003](0003-i18n-routing.md)                     | Prefixed locales with a country-based root redirect            | Accepted                    |
| [0004](0004-contact-form.md)                     | Contact form via Worker, Turnstile and Email Routing           | Accepted                    |
| [0005](0005-cv-pdf.md)                           | Generate the CV PDF from the site with Playwright              | Accepted                    |
| [0006](0006-ci-cd.md)                            | Build and deploy from GitHub Actions                           | Superseded by 0008 and 0010 |
| [0007](0007-agents-md.md)                        | AGENTS.md as the single agent-instructions file                | Accepted                    |
| [0008](0008-versioning-and-releases.md)          | Semantic versioning with release-please, and release = deploy  | Superseded by 0014          |
| [0009](0009-git-workflow.md)                     | Git workflow: branch names, squash merges and repository rules | Accepted, amended by 0019   |
| [0010](0010-ci-and-automation.md)                | CI checks, preview deploys and repository automation           | Accepted                    |
| [0011](0011-claude-github-action.md)             | Claude Code GitHub Action                                      | Proposed                    |
| [0012](0012-design-system-foundations.md)        | Design system foundations: tokens, fonts and scoped CSS        | Accepted                    |
| [0013](0013-version-bump-per-pr.md)              | Every merged PR raises the version, chosen when it is opened   | Superseded by 0014          |
| [0014](0014-release-on-merge.md)                 | Bump the version in the PR, release on merge                   | Superseded by 0019          |
| [0015](0015-release-notes-from-pr.md)            | Release notes from a section in the PR                         | Accepted                    |
| [0016](0016-relative-units.md)                   | Sizes relative to the visitor's font size                      | Accepted                    |
| [0017](0017-release-history-backfill.md)         | One-off renumbering of the release history                     | Accepted                    |
| [0018](0018-private-preview-before-launch.md)    | Private preview on workers.dev before launch                   | Accepted, amended by 0019   |
| [0019](0019-acceptance-branch-and-promotion.md)  | Acceptance branch, and releases by promotion to main           | Accepted                    |
| [0020](0020-dependency-updates.md)               | Dependency updates with Renovate and a 48-hour release age     | Accepted                    |
| [0021](0021-domain-on-cloudflare.md)             | levibroeksma.com on Cloudflare, acceptance on acc.             | Accepted                    |
| [0022](0022-live-project-data.md)                | Live project data from GitHub at build time                    | Accepted, amended by 0023   |
| [0023](0023-live-project-data-in-the-browser.md) | Live project data refreshed in the browser                     | Accepted                    |
