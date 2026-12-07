# Dart Analytics: showcase brief

Input for the projects master page and the Dart Analytics case study. It records what Levi decided in the brainstorm of 2026-12-06, the facts the copy may use, a content outline in Dutch and English, the assets to make, and what is still open.

All copy below is a **draft**. Levi reviews site text section by section, back and forth, before it is final. The case study page design ("E · Custom") was approved by Levi on 2026-12-06; its spec is in [the design system](design-system.md#case-study-page-e--custom) and the page is built at `/{locale}/projects/dart-analytics/`. The projects master page is still to be designed.

## Decisions

| Topic               | Decision                                                                                                                                                                   |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Public name         | **Dart Analytics** (as in the repo)                                                                                                                                        |
| Repository link     | Link to [github.com/levibroeksma/dart-analytics](https://github.com/levibroeksma/dart-analytics) from the card and the case study                                          |
| Live app            | Not linked. The app is private behind a login.                                                                                                                             |
| Status              | **Ongoing**. Show it as a tag on the homepage card, the master page card and the case study.                                                                               |
| Story order         | 1. Engineering discipline. 2. Building with AI inside guardrails. 3. Product and data depth as the proof.                                                                  |
| AI                  | Said openly: it is Levi's first project built with Claude Code, and he used it to learn how to build effectively with AI. Do **not** quote the share of commits by Claude. |
| Audience of the app | Only Levi uses it today, while it is in development. Copy says it is "built to scale to more users". No mention of commercialisation.                                      |
| Homepage carousel   | Dart Analytics plus a second "more coming soon" card (launch checklist).                                                                                                   |

## Why it exists

Levi built it for himself, to track his own darts level and progression over time. The popular counter apps put detailed statistics behind a paywall and do not offer configurable training routines, and he wanted both. It is built to scale, so friends can join later.

Do not name a competing app on the site.

## Facts the copy may use

Counted in the repository on 2026-12-06. Recount before the copy is final, because the project is ongoing.

| Fact                     | Value                                                                                                                                |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| Started                  | July 2026                                                                                                                            |
| Game modes               | 18, from 501, 121 and Cricket to training games such as Bob's 27, Shanghai and Around the Clock                                      |
| Game rulesets documented | 52                                                                                                                                   |
| DartBot opponent         | 15 levels, calibrated on real throw data                                                                                             |
| Statistics               | Heatmap, target accuracy, miss direction, grouping, checkout rate and paths, bust rate, scoring trend, and a replay of every session |
| Training                 | Configurable routines and weekly schedules                                                                                           |
| Decision records         | 501+ (MADR files, numbered by a bot in CI; "501" doubles as a darts reference)                                                       |
| Custom agent skills      | 12 (for example `retro`, `capturing-discovered-work`, `run-all-gates`, `authoring-game-rules`)                                       |
| Agent hooks              | 6 (edit gate, reuse lookup, no commits on `main`, context drift, session start, worktree create)                                     |
| Repository check scripts | 33                                                                                                                                   |
| CI workflows             | 9                                                                                                                                    |
| Database migrations      | 55                                                                                                                                   |
| Test files               | About 640                                                                                                                            |
| Commits                  | More than 2,800 (optional; do not split by author)                                                                                   |
| Stack                    | Astro, TypeScript, Alpine.js, PostgreSQL on Neon, Drizzle, Cloudflare Workers, Vitest, installable as a PWA                          |

## Keep out of view

- Levi's account, email address and anything that identifies the login.
- The live app's URL.
- Neon project details, connection strings and the auth setup.
- Real statistics are fine when they appear in an image. Do not put them in page text.

## Content outline

Each section gives its purpose, the points to cover, and a first draft line in both languages. Dutch is the primary language. The drafts set tone and length only.

### Card (homepage carousel and master page)

- Name, the "ongoing" tag, one-line summary, cover image, link to the case study.
- NL draft: "Mijn eigen darts-app: elke pijl vastgelegd, van trainingsschema tot heatmap."
- EN draft: "My own darts app: every dart recorded, from training schedule to heatmap."
- Second carousel card: "Meer projecten volgen" / "More projects coming soon".

### Master page entry

The master page lists projects. Dart Analytics needs: name, tag (ongoing), period (since July 2026), role (own project, design and build), short summary of two or three lines, stack tags, cover image, links to the case study and the repository.

### Case study

1. **Intro**
   - What it is, for whom, and status (ongoing, built to scale to more users).
   - NL: "Dart Analytics houdt mijn dartniveau bij, pijl voor pijl. Ik bouwde het voor mezelf, maar vanaf het begin zo dat het kan groeien naar meer spelers."
   - EN: "Dart Analytics tracks my darts level, dart by dart. I built it for myself, but from day one so it can grow to more players."
   - Key facts strip: period, role, stack, links (repository).

2. **The problem**
   - Counter apps keep detailed statistics behind a paywall and offer no training routines you configure yourself. Levi wanted both, and to own his data.
   - NL: "Ik wilde weten waar mijn pijlen echt landen, en trainen met schema's die ik zelf samenstel."
   - EN: "I wanted to know where my darts really land, and to train with schedules I put together myself."

3. **Architecture first** (story 1)
   - Every change is designed in the docs before it is built. The docs are the source of truth.
   - The data model rule: "store what happened, derive what it means". Every dart is stored as a fact; statistics are derived from facts, so they can be replayed and recomputed.
   - 501+ decision records explain why each choice was made.
   - CI: quality gates on every PR, a decision ledger check, migrations rehearsed on a throwaway copy of the production database before deploy, then migrate and deploy to Cloudflare Workers.
   - NL: "Eerst ontwerpen, dan bouwen. Elke beslissing staat op papier, met de reden erbij."
   - EN: "Design first, then build. Every decision is written down, with the reason why."

4. **Building with AI, inside guardrails** (story 2)
   - Levi's first project with Claude Code, and on purpose a way to learn how to build well with AI.
   - Guardrails: 12 custom skills, 6 hooks (for example an edit gate that runs the right checks on every edit, and a reuse lookup that points to existing components before new ones are made), 33 check scripts, pre-push gates.
   - Self-improving loop: a retro after a session turns each mistake into a new automated check or rule, so it does not happen twice. Discovered work is captured as issues, not lost.
   - Optional: one concrete example of a gate that caught a bug or saved rework (open item).
   - NL: "Mijn eerste project met Claude Code. Ik gebruikte het om te leren hoe je met AI bouwt zonder in te leveren op kwaliteit."
   - EN: "My first project with Claude Code. I used it to learn how to build with AI without giving up on quality."

5. **What it does** (story 3)
   - 18 game modes, solo or against guests.
   - DartBot: an opponent with 15 levels, calibrated on real throw data, that throws darts a human could have thrown.
   - Statistics per game: heatmap, miss direction, checkout paths, scoring trend, session replay.
   - Training: configurable routines and weekly schedules.
   - Installable as an app on a phone (PWA).
   - Each feature pairs with a screenshot.

6. **Stack**
   - Astro, TypeScript, Alpine.js, PostgreSQL on Neon, Drizzle, Cloudflare Workers, Vitest.
   - One line on why: one TypeScript codebase from database to screen, on serverless hosting that costs little at low traffic.

7. **What's next**
   - Ongoing. Next steps from the repository roadmap, chosen by Levi (open item).
   - Built to scale to more users.

8. **Links**
   - Repository. No live app link.

## Assets

Placeholders for now. Levi provides the real assets later; he can make all of them.

| Asset                                        | Use                               | Notes                                                                                                                          |
| -------------------------------------------- | --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Cover image                                  | Card, master page, social preview | Phone frame with the play screen or a heatmap                                                                                  |
| Screenshot: play screen (board input)        | Case study, "What it does"        | Mid-leg against the DartBot                                                                                                    |
| Screenshot: statistics heatmap               | Case study                        | Real data is fine in the image                                                                                                 |
| Screenshot: miss direction or checkout paths | Case study                        |                                                                                                                                |
| Screenshot: DartBot level picker             | Case study                        | Shows average and checkout bands per level                                                                                     |
| Screenshot: training routine or schedule     | Case study                        |                                                                                                                                |
| Short loop video, 10 to 20 seconds, muted    | Case study, near the top          | A visit against the DartBot. Must respect `prefers-reduced-motion`: show a still frame with a play button instead of autoplay. |
| Diagram: architecture and data flow          | Case study, "Architecture first"  | Facts, derived statistics, Worker, Neon                                                                                        |
| Diagram: the guardrail loop                  | Case study, "Building with AI"    | Session, gates, retro, new check                                                                                               |

Every image needs alt text in Dutch and English. Every screenshot shows both light and dark, if the app has both.

## Later options

- A public read-only demo with seeded, fake data. It needs work in the app itself, so it is not part of v1.

## Open items

- Levi reviews and rewrites all copy, section by section.
- One concrete example where a gate or the retro loop paid off.
- Which next steps to name under "What's next".
- Real screenshots, the loop video and the cover image.
- Recount the facts just before the copy is final.
- Content model: `src/content/projects.json` has a `caseStudy` flag; the case study content lives in `src/content/case-studies.json`. The projects overview page is part of the master page design and build.
