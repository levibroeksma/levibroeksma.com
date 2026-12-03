# levibroeksma.com

Personal website and portfolio of Levi Broeksma, a full stack engineer. It's an online CV in Dutch and English, with a contact form and a downloadable CV PDF. Project showcases come next.

## Status

Base setup. The Astro project, i18n routing and CI checks are in place. The design system foundations (tokens and fonts, see [docs/design-system.md](docs/design-system.md)) are in place; components are built from it next.

## Stack

- [Astro](https://astro.build) (static output, TypeScript, content collections)
- [Cloudflare Workers](https://developers.cloudflare.com/workers/) with static assets, Turnstile, Email Routing, and Web Analytics
- GitHub Actions for CI, CV PDF generation (Playwright), and deployment

## Documentation

- [Goals](docs/goals.md)
- [Architecture](docs/architecture.md)
- [Decision records](docs/decisions/README.md)
- [AGENTS.md](AGENTS.md): instructions for coding agents

## Development

Requirements: Node 24 (see `.nvmrc`) and pnpm (the version is pinned in `package.json`; `corepack enable` picks it up).

```sh
pnpm install
pnpm exec playwright install chromium   # once, for the end-to-end tests
pnpm dev                                # http://localhost:4321
```

Before pushing, run all checks:

```sh
pnpm check
```

See [AGENTS.md](AGENTS.md#commands) for the individual commands.

Use the commit message template:

```sh
git config commit.template .gitmessage
```

## Workflow

- Branches are named `<type>/<short-description>`, for example `feat/contact-form`.
- PR titles follow [Conventional Commits](https://www.conventionalcommits.org). PRs are squash-merged, so the title becomes the commit on `main`.
- Every merged PR raises the version. Before opening a PR, run `pnpm bump:suggest` and choose major, minor, patch or other; the title must match the choice (`!` = major, `feat` = minor, any other type = patch, other = an exact `Release-As: x.y.z` or no raise with `chore`).
- [release-please](https://github.com/googleapis/release-please) keeps a Release PR open. Merging it publishes a GitHub Release and deploys the site.

See [ADR 0008](docs/decisions/0008-versioning-and-releases.md), [ADR 0009](docs/decisions/0009-git-workflow.md), [ADR 0010](docs/decisions/0010-ci-and-automation.md) and [ADR 0013](docs/decisions/0013-version-bump-per-pr.md).
