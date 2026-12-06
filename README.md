# levibroeksma.com

Personal website and portfolio of Levi Broeksma, a full stack engineer. It's an online CV in Dutch and English, with a contact form and a downloadable CV PDF. Project showcases come next.

## Status

The homepage is built in both languages. Until launch it runs on a private preview address; the CV page, project pages and the contact form handler come next.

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
- Every PR targets `acceptance`. PR titles follow [Conventional Commits](https://www.conventionalcommits.org). PRs are squash-merged, so the title becomes the commit.
- Merging into `acceptance` deploys the acceptance site. Test and approve changes there.
- To release, open a promotion PR from `acceptance` to `main`: run `pnpm release:suggest`, choose major, minor, patch or other, and write the body with `pnpm release:body <choice> <name>`. Merge it with a merge commit. That tags the version, publishes a GitHub Release with the combined release notes, and deploys production.
- Until launch, the site runs only on its private `workers.dev` address, and each PR gets its own preview link ([ADR 0018](docs/decisions/0018-private-preview-before-launch.md)).

## Deployment setup

Once, before the first deploy:

1. In Cloudflare, create an API token from the **Edit Cloudflare Workers** template.
2. Add it to the GitHub repository as the secret `CLOUDFLARE_API_TOKEN`, and your account ID as `CLOUDFLARE_ACCOUNT_ID`.
3. In **Workers & Pages**, create a Hello World Worker named `levibroeksma` (the name in `wrangler.jsonc`). It only reserves the name; the first deploy replaces it.
4. Turn on **Protect with Cloudflare Access** for that Worker, scope **All traffic**, with an Allow policy for your email (rule **Emails**, or **Email domain** with only the domain). Other Workers on the account are not affected.
5. In Cloudflare One, add the **One-time PIN** login method (Settings → Authentication), so you can sign in with a code sent by email.

To run the Worker locally against the built site: `pnpm build && pnpm exec wrangler dev`. For the contact form, copy `.dev.vars.example` to `.dev.vars`; it holds Cloudflare's Turnstile test secret. `wrangler dev` does not send real email.

### Contact form

Once per Cloudflare account ([ADR 0004](docs/decisions/0004-contact-form.md)):

1. **Email Routing** on the zone: turn it on and verify the destination address. Replace the SPF record with the one Cloudflare suggests; keep one SPF record only.
2. **Email Service**: onboard `levibroeksma.com` as a sending domain and add the DNS records it asks for.
3. **Turnstile**: create a widget for the hostnames `levibroeksma.com` and `levibroeksma.workers.dev`, mode **Managed**. Put the site key in `src/lib/turnstile.ts`.
4. Add the Turnstile secret key as the secret `TURNSTILE_SECRET_KEY` to both Workers, `levibroeksma` and `levibroeksma-acceptance`.

See [ADR 0009](docs/decisions/0009-git-workflow.md), [ADR 0010](docs/decisions/0010-ci-and-automation.md) and [ADR 0019](docs/decisions/0019-acceptance-branch-and-promotion.md).
