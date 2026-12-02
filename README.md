# levibroeksma.com

Personal website and portfolio of Levi Broeksma, a full stack engineer. It's an online CV in Dutch and English, with a contact form and a downloadable CV PDF. Project showcases come next.

## Status

Planning. The architecture is documented, and the implementation hasn't started yet.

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

Setup and commands will be added once the project is scaffolded. The planned tools are Node LTS and pnpm.
