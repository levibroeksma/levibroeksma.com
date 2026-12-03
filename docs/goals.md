# Goals

## Purpose

levibroeksma.com is Levi Broeksma's personal portfolio. It is:

1. An **online CV**.
2. A way to **get in touch** about job opportunities.
3. Later, a **showcase of projects**.

## Audience

- **Recruiters** looking at Levi as a candidate. They scan quickly, often on mobile, and may want a PDF to forward.
- **People who want to follow Levi's work.** They come back for new projects and, later, possibly posts.

## Roadmap

| Phase | Scope                                                         | Status                |
| ----- | ------------------------------------------------------------- | --------------------- |
| 1     | Online CV (Dutch and English), contact form, downloadable PDF | Planned               |
| 2     | Project showcases (case studies)                              | Planned               |
| 3     | Blog or notes                                                 | Maybe, not a goal yet |

The architecture keeps phase 2 and 3 cheap to add: each is a new content collection plus a few pages.

## Requirements

- **Bilingual.** Dutch is the default. Visitors outside the Netherlands and Belgium get English by default. Every page exists in both languages and visitors can switch.
- **Contact form** that delivers to Levi's inbox, protected against spam.
- **CV PDF** download per language, generated from the same data as the site.
- **Free tier only.** No recurring costs beyond the domain.
- **Edited mainly through Claude Code.** Content lives in the repo as typed Markdown or JSON. No CMS.
- **Fast and accessible.** Static pages, minimal JavaScript, WCAG 2.2 AA.
- **Own design system**, designed with Claude.

## Non-goals (for now)

- A CMS or admin interface.
- User accounts, comments, or a newsletter.
- A blog (see phase 3).
- Paid services.

## Success criteria

- A recruiter can read the CV, download the PDF, and send a message within a minute, on any device.
- Lighthouse scores of 95+ for performance, accessibility, best practices and SEO.
- Adding a CV entry or a project is a single content change, with no code changes.
