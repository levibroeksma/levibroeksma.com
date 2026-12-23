# Design system

The design system grows component by component. Each part starts as an approved design and only then becomes code (see [ADR 0012](decisions/0012-design-system-foundations.md)).

- **Source:** the "Blended portrait" menu bar and hero, approved by Levi on 2026-12-03. The mockup (desktop light and dark, phone light and dark, phone menu open) is a private artifact because it contains Levi's photo; it is not in this public repository.
- **Source:** the "Sticky split" about section, approved by Levi on 2026-12-03 (private mockup artifact, desktop and phone in both themes).
- **Source:** the "Year rows" experience section, approved by Levi on 2026-12-03 (private mockup artifact, desktop and phone in both themes).
- **Source:** the "Orbit with numbered rings" stack section, approved by Levi on 2026-12-03 (private mockup artifact, desktop and phone in both themes).
- **Source:** the "Carousel" project tiles, approved by Levi on 2026-12-03 (private mockup artifact, desktop and phone in both themes; sample projects and covers).
- **Source:** the "Full bleed, text right" contact section, approved by Levi on 2026-12-04 (private mockup artifact, desktop and phone in both themes), using Levi's coffee photo.
- **Source:** the "Three-way pill" theme toggle, approved by Levi on 2026-12-04 (private mockup artifact, desktop header and phone menu in both themes).
- **Source:** the "Cropped signature" footer and the solid "in" LinkedIn icon, approved by Levi on 2026-12-04 (private mockup artifact, desktop and phone in both themes).
- **Source:** the **case study page** "E · Custom", composed by Levi on 2026-12-06 from parts of four directions (private preview artifact "Case study page: design directions", desktop and phone in both themes). It is the template for every project page; Dart Analytics is the first.
- **Source:** the **version label, changelog link and live numbers** on the project card and the case study page, approved by Levi on 2026-12-16 (private mockup artifact "Live app label, changelog and live data", desktop and phone in both themes).
- **Source:** the whole homepage assembled as **homepage design v1**, approved by Levi on 2026-12-04 for desktop and phone in both themes (private preview artifact). It refines the parts above where they meet on one page; where this document and an earlier part differ, homepage v1 wins.
- **Code:** tokens in [`src/styles/tokens.css`](../src/styles/tokens.css), globals in [`src/styles/global.css`](../src/styles/global.css). Components use scoped `<style>` blocks built on these tokens.
- **Status:** tokens, fonts, the page shell (skip link, `<main>`) and the `Section` wrapper are built. The other components below are specified and built in page order.
- **Copy:** all text in the mockups and in the examples below (headings, intros, project names and summaries) is placeholder. Levi writes and reviews the final copy later.

## Principles

- **One blue, layered.** The page is built from shades of one navy blue, darkest at the edges and lighter towards a soft glow behind the photo. Depth comes from tone-on-tone layers and translucency, not from extra colours.
- **Light and dark are equal.** Same layout and the same blue in both themes. The viewer's system setting decides until they choose licht or donker in the ThemeToggle, which sets `data-theme` on `<html>`.
- **Three typefaces, three jobs.** Italic serif for display, mono for labels and navigation, a geometric sans for reading.
- **One seamless page.** Sections share one page background and have no backgrounds or clipping of their own. Glows, photo fades and cropped numbers flow across section borders; nothing ends in a hard line.
- **Generous space.** Wide margins and few elements per screen.
- **Always readable.** Decoration (glass, glow, threads, layering) never reduces text below WCAG 2.2 AA contrast.

## Units

Every size is relative to the visitor's default font size, so proportions stay the same when someone sets a larger or smaller font in their browser. At the default setting 1rem is 16px; the root font size is never overridden.

| Unit      | Used for                                                                                           |
| --------- | -------------------------------------------------------------------------------------------------- |
| `rem`     | Type, spacing, component sizes, radii, max widths, shadows, blur                                   |
| `em`      | Media and container query breakpoints, and offsets tied to an element's own type (cropped numbers) |
| unitless  | Line heights                                                                                       |
| `%`, `vw` | Fluid layout, mask and gradient stops, the fluid middle of `clamp()`                               |
| `px`      | Only hairline widths: 1px borders, 2px lines and focus outlines, so they stay crisp                |

Stylelint blocks `px` everywhere else. Pixel widths in this document (such as 390px and 1280px) name the phone and desktop viewports the designs were drawn at, and 960px and 1536px are image widths; neither is a CSS length.

## Colour

All colours are tokens. Values are `light / dark`.

| Token                        | Light                 | Dark                   | Use                                                                     |
| ---------------------------- | --------------------- | ---------------------- | ----------------------------------------------------------------------- |
| `--color-bg`                 | `#eef2f9`             | `#050a18`              | Page background, outer edges                                            |
| `--color-surface`            | `#e2e9f6`             | `#081129`              | Card gradient end, glow base                                            |
| `--color-ink`                | `#0b1530`             | `#eaf0ff`              | Headings and primary text                                               |
| `--color-ink-muted`          | `#4f5c7a`             | `#93a1c4`              | Body copy, inactive links, labels                                       |
| `--color-accent`             | `#2658f0`             | `#4d7cff`              | Accent text, italic name, active state                                  |
| `--color-accent-fill`        | `#2658f0`             | `#3d6af0`              | Solid button and icon-button fill                                       |
| `--color-on-accent`          | `#fff`                | `#fff`                 | Text on `--color-accent-fill`                                           |
| `--color-dartboard`          | `#00a6f4`             | `#00a6f4`              | The Dart Analytics app's sky blue, for its board in the case study hero |
| `--color-device-frame`       | `#2b2d33`             | `#2b2d33`              | iPhone frame (PhoneFrame)                                               |
| `--color-device-edge`        | `#5b5f68`             | `#5b5f68`              | Highlights on the iPhone frame                                          |
| `--color-device-bezel`       | `#0a0a0c`             | `#0a0a0c`              | Bezel around the iPhone screen                                          |
| `--color-device-screen`      | `#000`                | `#000`                 | iPhone screen and Dynamic Island                                        |
| `--color-glass`              | white 55%             | `rgb(30 52 120)` 38%   | Glass surfaces (pills, tags)                                            |
| `--color-glass-border`       | `#2658f0` 22%         | `rgb(130 165 255)` 28% | Glass outlines, outlined numbers                                        |
| `--color-thread`             | `#2658f0` 35%         | `rgb(120 155 255)` 50% | Threads that tags and buttons hang on                                   |
| `--color-glow`               | accent 30% in surface | accent 30% in surface  | Centre of the radial glow                                               |
| `--color-card`               | `#d6e0f2`             | `#0c1838`              | Top of a card's gradient (to surface)                                   |
| `--color-card-border-active` | accent 55%            | accent 55%             | Border of the highlighted card                                          |
| `--color-number`             | accent 13%            | accent 13%             | Faint cropped numbers                                                   |
| `--color-number-active`      | accent 30%            | accent 30%             | Cropped number in the highlighted card                                  |
| `--color-ring`               | accent 20%            | accent 20%             | Circle line shared by stacked cards                                     |
| `--color-orbit-1`            | `#08728a`             | `#3fc3dc`              | Atom orbit 01 (data and cloud), cyan                                    |
| `--color-orbit-2`            | accent                | accent                 | Atom orbit 02 (backend), blue                                           |
| `--color-orbit-3`            | `#7140d9`             | `#a27dff`              | Atom orbit 03 (frontend), violet                                        |
| `--color-orbit-4`            | `#b8358f`             | `#e07bc4`              | Atom orbit 04 (tools), pink                                             |
| `--color-ink-subtle`         | muted 75% in bg       | muted 75% in bg        | Inactive phone menu links (large text only)                             |

### Contrast (WCAG 2.2 AA)

| Pair                     | Light | Dark  |
| ------------------------ | ----- | ----- |
| Ink on bg                | 16.07 | 17.31 |
| Muted on bg              | 5.95  | 7.65  |
| Muted on surface         | 5.48  | 7.25  |
| Accent on bg             | 5.01  | 5.31  |
| Accent on surface        | 4.61  | 5.03  |
| On-accent on accent-fill | 5.62  | 4.65  |
| Ink on card              | 13.57 | 15.30 |
| Muted on card            | 5.03  | 6.76  |
| Accent on card           | 4.23  | 4.69  |

Rules that follow from this:

- Accent text passes AA on both `--color-bg` and `--color-surface` in both themes, at any size.
- Text never sits on the centre of the glow. The glow is behind the photo; text stays on the plain surface.
- On `--color-card`, light accent is 4.23: accent text inside cards is only used at 1.5rem (24px at the default size) or larger (card titles), where 3:1 is enough.
- White text on the dark `--color-accent` (`#4d7cff`) is 3.72, which fails, so solid fills use `--color-accent-fill`.
- The light accent is `#2658f0`, slightly darker than the mockup's `#2a5bf0`, which was 4.47:1 on `--color-surface` and failed AA for small text.

These two are the only deliberate changes from the approved mockup; both are barely visible.

## Typography

| Role    | Typeface                         | Token            | Used for                                |
| ------- | -------------------------------- | ---------------- | --------------------------------------- |
| Display | Instrument Serif, regular/italic | `--font-display` | Hero name, logo, phone menu links       |
| Body    | Outfit (variable)                | `--font-body`    | Intro, body copy, buttons, tags         |
| Mono    | Geist Mono (variable)            | `--font-mono`    | Role label, navigation, language switch |

All three are self-hosted via Fontsource. No font CDN.

| Token                    | Value                           | Use                                            |
| ------------------------ | ------------------------------- | ---------------------------------------------- |
| `--text-hero`            | `clamp(3.25rem, …, 6rem)`       | Hero name                                      |
| `--text-menu`            | `3rem`                          | Phone menu links                               |
| `--text-lead`            | `clamp(1rem, …, 1.125rem)`      | Hero intro                                     |
| `--text-body`            | `1rem`                          | Body copy                                      |
| `--text-button`          | `0.9375rem`                     | Buttons, role label                            |
| `--text-label`           | `0.8125rem`                     | Navigation, tags, switches                     |
| `--text-statement`       | `clamp(3.125rem, …, 4.75rem)`   | About statement                                |
| `--text-card-title`      | `clamp(1.5625rem, …, 2rem)`     | Card titles                                    |
| `--text-number`          | `clamp(7.875rem, …, 10.625rem)` | Cropped card numbers                           |
| `--text-year`            | `clamp(6rem, …, 9.375rem)`      | Cropped years on experience cards              |
| `--text-heading`         | `clamp(2.875rem, …, 3.75rem)`   | Section headings (experience, stack, projects) |
| `--text-heading-contact` | `clamp(2.75rem, …, 3.75rem)`    | Contact heading                                |
| `--text-company`         | `clamp(1.6875rem, …, 2rem)`     | Company names on experience cards              |
| `--text-title`           | `1.875rem`                      | Logo, project names, the footer's coffee line  |
| `--text-signature`       | `clamp(6.5rem, …, 18.75rem)`    | Footer signature                               |
| `--text-mono-sm`         | `0.75rem`                       | Follow rail label, form labels, "nu" pill      |
| `--text-mono-md`         | `0.875rem`                      | Footer page links                              |
| `--leading-tight`        | `0.95`                          | Display type                                   |
| `--leading-body`         | `1.55`                          | Running text                                   |

Display type uses `--tracking-display` (`-0.02em`). Navigation links are lowercase mono; phone menu links use capitals in the italic serif.

## Space, layout and radius

- **Section rhythm (homepage v1):** sections are as tall as their content. Desktop gaps between one section's content and the next: about 7.5rem from about to experience, 6.875rem from experience to stack and 8.125rem from stack to projects; the other gaps stay at about 11.25rem. Phone: about 4.0625rem from experience to stack, 5.625rem from stack to projects and 5.75rem from contact to the footer.
- Section gap tokens: `--section-gap` (11.25rem), `--section-gap-about` (7.5rem), `--section-gap-experience` (6.875rem) and `--section-gap-stack` (8.125rem) on desktop; `--section-gap-phone-experience` (4.0625rem), `--section-gap-phone-stack` (5.625rem) and `--section-gap-phone-contact` (5.75rem) on phones. Each is the space after that section's content.
- Control sizes: `--size-control-lg` (3rem: carousel buttons, form fields), `--size-control` (2.875rem: follow rail buttons), `--size-control-sm` (2.625rem: footer social buttons).
- Spacing scale on a 0.25rem base: `--space-1` (0.25rem) to `--space-16` (4rem).
- `--gutter`: page side padding, 1.25rem on phones to 4rem on wide screens. `--content-max`: 80rem.
- `--header-offset`: 6rem, the space the sticky header takes at the top of the viewport. In-page links land below it (`scroll-padding-block-start` on `html`), and sticky content starts below it.
- Radius: `--radius-tag` (0.625rem) for tags, `--radius-icon` (0.875rem) for square icon buttons, `--radius-sheet` (1.25rem) for sheets and cards, `--radius-field` (0.75rem) for form fields, `--radius-card-glass` (1.625rem) for the footer's glass card on phones, `--radius-pill` for pills and buttons.

## Effects

- **Glass:** `--color-glass` background, `--border-hairline` solid `--color-glass-border`, `backdrop-filter: blur(var(--blur-glass))`.
- **Glow:** a separate radial-gradient element (accent at about 24% fading to transparent) behind the photo. It must never be clipped by a parent: use a large element (about 51.25 × 45rem in the hero, overflowing into the next section) that fades fully to transparent, not a `drop-shadow` on a masked image, which cuts the glow off at hard edges.
- **Page background:** one `--color-bg` behind the whole page; sections add only transparent glows on top of it.
- **Thread:** a 1px line from transparent to `--color-thread`, ending in a 0.5625rem accent dot with `--glow-dot`. Threads are short (130–11.875rem) so their fade stays visible.
- **Photo fade:** a frameless cut-out with a vertical mask, solid until 62% and transparent at the bottom, so it blends into the section. Slightly desaturated (`saturate(0.85)`, plus `brightness(0.95)` in dark mode).
- **Outlined number:** very large Outfit 800 with a transparent fill and a 1px `--color-glass-border` stroke, cropped off the section edge. Decorative only (`aria-hidden`).
- **Accent shadow:** `--shadow-accent` under solid accent buttons.
- **Card:** the Card component. `--radius-sheet`, gradient from `--color-card` (top left) to `--color-surface`, `--border-hairline` solid `--color-glass-border`. The highlighted card swaps to `--color-card-border-active` and `--shadow-card-active`.
- **Cropped number:** Outfit 800 at `--text-number`, letter-spacing `-0.06em`, filled with `--color-number`, placed at `left: -0.24em` so about 55% of the leading 0 shows. Unlike the hero's outlined years number, it has a fill and no stroke. Decorative (`aria-hidden`).
- **Cropped year:** the same faint Outfit 800 number at `--text-year`, anchored to a card's bottom-right corner (`right: -0.08em`, `bottom: -0.16em`) so it is cropped off two edges. Card text keeps a max width so it wraps before the year. Decorative (`aria-hidden`).
- **Shared ring:** one circle drawn through several stacked cards, visible inside the cards but not in the gaps: a 2px `--color-ring` line, no fill. Each card draws its own slice with the same centre (positioned per card, clipped by the card's `overflow: hidden`). It stays clear of the cropped numbers.
- **Atom:** a core disc with tilted electron orbits around it, seen in 3D. Each orbit has its own colour (`--color-orbit-1` to `--color-orbit-4`): a 2px line at 38% (60% for the near half, which is drawn over the core), and the dot and border of its tags. Tags move slowly along their orbit; on the far half they shrink to 82%, fade to 60% and pass behind the core. Every tag stays readable. Orbits and core are decorative (`aria-hidden`).

## Components

Specified from the approved design. Built one by one in later PRs, each with its own approval if it adds anything not shown here.

### SiteHeader (desktop)

- Open bar with no background, on top of the hero; padding `--space-8` vertical, `--gutter` horizontal.
- Sticky on every screen size: it stays at the top of the viewport when the page scrolls. When the page is scrolled, the bar gets a glass layer (`--color-glass`, `--blur-glass` and a `--color-glass-border` hairline at the bottom) so its content stays readable over the page, and on pages where it lies over the hero its vertical padding shrinks to `--space-4` (`--space-3` below 56em). Both changes fade in over 0.2s. At the top of the page it is the open bar again.
- Left: logo "Levi." in `--font-display` italic, 1.875rem, a link to the homepage.
- Centre: page links in `--font-mono` `--text-label`, lowercase, `--color-ink-muted`, 2.25rem apart; the current page in `--color-ink` with `aria-current="page"`. No dot or underline. Only pages that exist are linked: "cv" and "projecten" are added when those pages are built.
- Right: LanguageSwitch, ThemeToggle, then a glass pill "Neem contact op" / "Get in touch".
- Right group items are `--space-4` apart.
- Below 56em (the header breakpoint) the links and right group are replaced by a glass "menu" pill that opens MobileMenu.

### MobileMenu

- Full-screen sheet with the radial glow in the upper right, logo and close pill at the top.
- Links at the bottom in `--font-display` italic, `--text-menu` (3rem), with initial capitals. Current page in `--color-accent`; other pages in `--color-ink-subtle` (`--color-ink-muted` 75% into `--color-bg`, 4.69:1 in dark, above the 3:1 needed for large text).
- Footer row in mono 0.8125rem on one line (`white-space: nowrap`, gap 0.75rem; it wraps only when the screen is too narrow): LanguageSwitch and ThemeToggle on the left, "linkedin ↗ github ↗" on the right.
- Built as a modal `<dialog>` opened by the header's "menu" pill (`commandfor` / `command="show-modal"`), so it opens, closes, traps focus and closes on Escape without JavaScript in current browsers. A small script adds the same for older browsers, closes the menu when a link is chosen, and closes it when the window grows past 56em. Focus starts on the close pill and returns to the menu pill. The page behind does not scroll while it is open.
- The menu pill and the close pill ("sluiten" / "close") are the same glass PillButton: mono `--text-label` weight 500, padding 0.5625rem × 1rem.
- The ThemeToggle in the menu uses smaller 1.875 × 1.625rem segments.

### LanguageSwitch

- Mono `--text-label` weight 500: "nl / en" in a fixed order, the active language in `--color-ink` (weight 500), the other in `--color-ink-muted` and a link to the same page in that language via `localizedPath()`. Each language code has `lang`; the link's accessible name is the language name ("English", "Nederlands").

### ThemeToggle ("Three-way pill")

- A glass pill (`--color-glass`, hairline `--color-glass-border`, `--radius-pill`, 0.1875rem padding) with three 2 × 1.75rem icon segments, 0.125rem apart: systeem (monitor), licht (Iconoir sun-light) and donker (Iconoir half-moon), 1rem icons with a 1.5px line.
- The active segment: `--color-accent-fill` with `--color-on-accent` and a soft accent shadow. The others: `--color-ink-muted`.
- Systeem is active until a visitor chooses and follows `prefers-color-scheme`. Licht and donker set `data-theme="light"` or `"dark"` on `<html>`.
- The choice is stored on the device (localStorage) and applied by a small inline script in `<head>` before first paint, so the wrong theme never flashes. Without JavaScript the site simply follows the system setting.
- Placement: SiteHeader right group, between the LanguageSwitch and the contact pill; MobileMenu footer row, next to the LanguageSwitch.
- Built as native radios in a fieldset; the inline script also sets `data-theme-preference` on `<html>`, which marks the active segment before first paint. Without JavaScript the toggle is hidden.
- Accessible: a radio group labelled "Thema" / "Theme"; each segment is a radio named "Systeem", "Licht", "Donker" / "System", "Light", "Dark"; arrow keys move between them; `:focus-visible` shows the focus ring.

### Button

- Pill shape, `--text-button`, weight 600, padding about 0.875rem × 1.5rem (0.75rem × 1.125rem on phones).
- **Solid:** `--color-accent-fill` background, `--color-on-accent` text, `--shadow-accent`.
- **Glass:** glass surface, `--color-ink` text, no shadow.
- Renders as `<a>` for navigation and `<button>` for actions.
- Phone padding applies below 40em.

### Icon

- Inline SVG on a 24 × 24 view box, 1em square so it follows the font size, `currentColor`, 1.5px line. Always `aria-hidden`; the control around it carries the name.
- Icons live in one registry (`src/components/icons.ts`) and are added when a component needs them. There is no site-wide icon set (see ProjectsSection).

### StackTag

- Glass tag with `--text-label` Outfit 500, padding about 0.5625rem × 0.875rem, `--radius-tag`, hanging on a thread with a glowing dot.
- Two layers for depth: **front** (scale 1.08, in front of the photo) and **back** (scale 0.94, behind the photo, softer glass at 70% and border at 60%, no glow on the dot).
- Never rotated. Every tag stays fully readable, and no thread crosses the face.
- Hero set: front TypeScript, Python, PostgreSQL; back Django, Vue & React, Astro. Labels come from content, not the component.
- On phones only a couple of tags show, positioned around the photo.

### FollowRail

- Vertical column between the hero text and the photo: "volg mij" / "follow me" in mono 0.75rem set vertically, a thread, then two square icon buttons (2.875rem, `--radius-icon`, `--color-accent-fill`, `--shadow-accent`) for LinkedIn and GitHub. The first button carries the thread's dot.
- **Icons:** LinkedIn as the Simple Icons letters only (solid "in", no square; Levi chose it over the square logo, a line "in" and circular marks) and GitHub as the Simple Icons mark, 1.25rem in `--color-on-accent`. The same two icons are used in the Footer.
- Only LinkedIn and GitHub. Each button has an accessible name ("LinkedIn", "GitHub") and opens the profile.
- Hidden on phones; the links move to the MobileMenu footer.

### Hero

- Full-viewport section on the shared page background, with the large glow element behind the photo flowing into the about section (no background or clipping of its own).
- Text block on the left (max about 35rem): role label in mono accent ("// full stack engineer"), name in `--font-display` `--text-hero` with the surname in italic accent, intro in `--text-lead` muted (max 40ch), then a solid and a glass Button.
- Photo on the right with the photo fade and the glow behind it; StackTags in two layers around it; FollowRail in between; outlined years number cropped off the bottom-left.
- **Years of experience:** Levi started in design and frontend in 2018. The outlined number and the intro ("Ruim zeven jaar") use the current year − 2018 − 1 (7+ in 2026), computed at build time, never hard-coded.
- Phone: photo centred at the top, text block about 3.375rem below the photo's fade, no FollowRail or outlined number; the hero is about 47.875rem tall at 390px wide.
- Build: the hero is a stage of at least 48.75rem (or the viewport height) and at most `--content-max` plus two gutters wide; text, photo, tags and rail are placed on it as in the mockup. The header lies over it. The glow is a 51.25 × 45rem radial gradient on the section's `::before`, wider than the page; `main` clips it sideways (`overflow-x: clip`) so the page never scrolls sideways. The phone layout applies below 56em, the header breakpoint.
- Content: role, name, intro (with `{years}` written in words) and the six StackTag labels come from the profile collection. Tag positions are part of the component.
- Until the CV and projects pages exist, "Bekijk mijn cv" links to `#experience` and "Projecten" to `#projects`.
- Tablet (56em to 75em, not in the mockups; built in step 11 for Levi to review): no FollowRail (the profile links stay in the footer and the mobile menu), the photo takes 56% of the stage at 85% height and the text column narrows to 24rem, so the text stays clear of the photo. Below 68.75em the back layer of StackTags is hidden, because those tags fall behind the shoulder.

### AboutSection ("Sticky split")

- First section below the hero, on the plain `--color-bg` with a soft radial glow at the top left behind the statement. Two columns on desktop (gap about 5rem), padding 6rem × `--gutter`.
- **Left column, sticky** (`position: sticky`, top about 6rem): kicker in mono accent ("// over mij" / "// about me"), the statement in `--font-display` `--text-statement` (line-height 1.02, max 12ch) with one phrase in italic accent, the intro in `--text-lead` muted (career: design since 2016, frontend since 2018, full stack since 2021), and a glass Button "Lees mijn cv" / "Read my CV".
- **Statement:** one of several lines, picked at random on each page load (server-rendered default, swapped on the client; no timed rotation). Lines live in content, per language.
- **Right column:** three equal cards (`grid-auto-rows: 1fr`, gap 1.125rem), each with a cropped number 01–03, a title in `--font-display` `--text-card-title` on one line (`white-space: nowrap`, with an italic accent phrase) and a body in `--text-body` muted of about two lines. Copy is chosen so every title fits one line at 390px.
- The card currently in view is highlighted (active border, shadow and `--color-number-active`); the first card is highlighted by default. With `prefers-reduced-motion` the highlight changes without transition.
- A shared ring runs through the three cards, centred right of the numbers.
- **Phone:** one column, not sticky: kicker, statement (3.125rem), intro, then the cards; the CV button is hidden here because the hero already has it. Card padding leaves room for the larger numbers.
- Semantics: a `<section>` with the statement as its `<h2>`; cards are an ordered list with `<h3>` titles.
- Build: all statements are rendered in the `<h2>`, all but the first `hidden`; a script shows one at random. The highlight follows the card that crosses the middle of the viewport (`IntersectionObserver`). The ring is one 30rem circle per card, shifted up by the card height plus the gap for each next card, so the slices line up. Statements, intro and cards come from the about collection; the accent phrase is a separate field.
- Until the CV page exists, "Lees mijn cv" links to `#experience`.

### ExperienceSection ("Year rows")

- Below the AboutSection, mirrored from it for rhythm: the cards on the left (about two thirds), the heading on the right, vertically centred, gap about 4.5rem. Soft radial glow on the right behind the heading.
- **Heading column:** kicker in mono accent ("// ervaring" / "// experience"), a heading in `--font-display` (3.75rem desktop, 2.875rem phone) with an italic accent phrase, and one line of intro in `--text-lead` muted pointing to the CV page.
- **Cards:** one per role, newest first, equal height (`grid-auto-rows: 1fr`, gap 1.125rem), using the card effect. Each card has the company in `--font-display` (2rem, 1.6875rem on phones), the title in mono accent, the dates in mono muted (right-aligned on desktop, above the company on phones), and the one-line summary in `--text-body` muted, max about 30ch on desktop. The start year is a cropped year. The current role is highlighted and carries a "nu" / "now" pill (solid `--color-accent-fill`, mono 0.75rem, `--radius-pill`).
- **Ring:** the shared ring runs through the left part of the cards, clear of the years. Left out on phones, where it can't stay clear of them.
- **Phone:** heading first, then the cards.
- Content: company, title, dates and summary per role, per language, from the CV content collection. No stack tags yet.
- Semantics: a `<section>` with an `<h2>`; the roles are an ordered list with `<h3>` company names and `<time>` elements for the dates.
- Build: roles come from the `cv` collection (`start` and optional `end` as `YYYY` or `YYYY-MM`); a role without `end` is the current one, gets the highlight and the pill. Dates use the short month of the page language (`formatRoleDate()`). The heading and intro are UI strings. The intro does not name a number of years, so it cannot disagree with the hero.

### StackSection ("Atom")

- Below the ExperienceSection. Heading column on the left (about 40%), the atom on the right (about 60%, max 41.25rem wide, aspect 660:380), vertically centred, gap about 2.5rem. Soft radial glow behind the atom. Approved by Levi on 6 December 2026 (mockup in the project files, `design/stack-atom-v1/`); it replaces the "Orbit with numbered rings".
- **Heading column:** kicker in mono accent ("// stack"), a heading in `--font-display` (3.75rem desktop, 2.875rem phone) with an italic accent phrase, one line of intro in `--text-lead` muted, then the legend: four mono 0.8125rem muted rows, each starting with a short 2px line and its number in the orbit colour ("01 data & cloud", "02 backend", "03 frontend", "04 tools"). Hovering a row lights up its orbit and tags and dims the others. Under the legend a glass pill button "pauze" / "pause" (mono, pause icon) stops the motion and becomes "afspelen" / "play".
- **Atom:** the atom effect. A core disc (card gradient, glass border, 23% of the atom width) reads "full _stack_" in `--font-display`. Orbits inside out: 01 data and cloud, 02 backend, 03 frontend, 04 tools (operating systems, editors and AI tools, design and planning tools), with radii of 17.6%, 26.7%, 37.6% and 48.8% of the atom width, tilts of 58°, 62°, 64° and 66°, and screen rotations of −58°, 52°, −24° and 14°. Inner orbits turn faster: about 72 seconds per turn for 01 to 3 minutes for 04. Tags are glass tags with an orbit-coloured dot and border, `--text-label` (01: `--text-mono-md`).
- **Motion:** hovering the atom slows it to a quarter of its speed. The animation runs only while the atom is in view and the tab is visible. With reduced motion the tags hold still at their start positions and the pause button is hidden. Without JavaScript the tags show at their start positions.
- **Phone and tablet:** the atom keeps its 41.25rem width. On phones it is centred on the core under the heading column, and the outer orbits run off both screen edges (the page clips them, it never scrolls sideways). Tablet (56em to 75em): one column, the atom centred under the heading.
- No skill levels or bars. Content: the groups and their tools per language, from content, not the component.
- Semantics: a `<section>` with an `<h2>`; the atom holds a list of groups (visually hidden `<h3>` per group, in legend order) each with a list of tools. The legend is `aria-hidden`.
- Build: `src/lib/atom.ts` holds the orbits, `atomPoint()` (a tag's place and depth at a moment) and `initAtom()` (the animation loop, pause button and legend hover). The atom is a size container; tags are placed with `translate` in `cqi`, so the layout scales with the atom. The server renders the start positions. The heading, intro and groups come from the `stack` collection.

### ProjectsSection ("Carousel")

- Below the StackSection. A heading row, then a row of project cards that runs off the right edge so the next card peeks in.
- **Heading row:** kicker in mono accent ("// projecten" / "// projects") and a heading in `--font-display` (3.75rem desktop, 2.875rem phone) with an italic accent phrase on the left; a glass Button "Alle projecten" / "All projects" with an arrow-up-right icon on the right, aligned to the bottom of the heading. On phones the button sits under the heading.
- **Rail:** the card shadows must not be clipped by the scroller: give the rail about 1.5rem top and 4.5rem bottom padding, cancelled by negative margins. A native horizontal scroller (`overflow-x: auto`, `scroll-snap-type: x mandatory`, one snap point per card) that bleeds into the right page gutter. Cards 23.75rem wide (18.75rem on phones), gap 1.25rem (0.875rem on phones).
- **Card:** the card effect, padding about 0.875rem with 1.625rem at the bottom. A cover image on top, 18.75rem tall (13.75rem on phones), `--radius-icon` (0.875rem) with a glass border. Below it the project name in `--font-display` (1.875rem), a mono 0.8125rem accent line with client or context and years, and a one-line summary in `--text-body` muted. The newest project uses the highlighted card style.
- **Version label and facts (projects with a case study):** a glass pill on the cover's top-left corner (1.625rem from the card edge) with the latest release version in mono `--text-mono-sm` accent and a pulsing accent dot. It always uses the dark theme (`color-scheme: dark`), so it reads on the screenshot in both themes. At the bottom of the card, behind a hairline, the first two case study stats in mono 0.8125rem muted, one left and one right, with live values. The label and facts update in the browser every five minutes (ADR 0023). The whole card is one link to the case study; nothing inside it links elsewhere, and there is no changelog link on the card.
- **Controls:** under the rail, round 3rem previous (glass) and next (solid `--color-accent-fill`) buttons with arrow-left and arrow-right icons, then a 2px progress line (track `--color-ring`, fill `--color-accent`, max 15rem) showing the scroll position. Left and right arrow keys move one card; a button is disabled at its end of the rail; touch devices swipe. Reduced motion: no smooth scrolling.
- **Icons:** the arrows in the mockup are Iconoir (arrow-up-right, arrow-left, arrow-right). There is no site-wide icon set: Levi picks each icon on its own merits, so sets may be mixed.
- Content: a handful of featured projects per language from the projects content collection; each card links to its project page and the button to the projects page.
- Semantics: a `<section>` with an `<h2>`; the rail is a labelled list; each card is an `<article>` with an `<h3>` link; covers have alt text in both languages.
- Build: the cards come from the `projects` collection (`featured` entries), newest start date first; the first card is highlighted. `initCarousel()` in `src/lib/carousel.ts` connects the buttons, arrow keys and progress line; without JavaScript the rail still scrolls and the controls stay hidden. A button at the end of the rail gets `aria-disabled` instead of `disabled`, so it keeps focus. The covers are placeholder SVGs drawn after the mockup. Until the projects page and project pages exist, the "Alle projecten" button and the card links are left out, as in the header.

### ContactSection ("Full bleed, text right")

- The last section of the homepage. Levi's coffee photo (two blue cups on a wooden table, drawn in pencil on the left and photographed on the right) fills the section edge to edge, with the heading and form on the right.
- **Photo:** full section height, shifted left (about -12.5rem at 1280px wide) so the whole sketch shows uncovered on the left and the cups end before the text column. It has alt text in both languages.
- **Fade:** no overlay. The photo bleeds 3.75rem above and below the section and fades into the page with two nested masks (one per element, no `mask-composite`, so every browser renders them): an outer wrapper with a horizontal fade (solid to 48%, 30% at 58%, transparent at 66%) and the photo itself with a subtle oval (`radial-gradient(ellipse 66% 50% at 36% 50%)`, solid to 42%, transparent at the edge). No straight edges anywhere. The sketch is never covered.
- **Text column:** right, max about 31.25rem, vertically centred. Kicker in mono accent ("// contact"), a heading in `--font-display` (3.75rem desktop, 2.75rem phone) with an italic accent word, one line of intro in `--text-lead` muted, then the form.
- **Form:** name and e-mail side by side, message below, all glass fields (3rem, 0.75rem radius, mono 0.75rem muted labels); a solid Button with the coffee-cup icon (Iconoir); a short muted note on reply time. A real form; the handler is decided when it is built.
- **Phone:** the whole photo as a 23.75rem band on top (starting 2.5rem above the section) with an oval fade (`ellipse 85% 50%`, solid to 30%); then heading, intro and form in one column.
- **Image delivery:** never the original 2.3 MB PNG. Keep one high-quality source in `src/assets/` and let Astro's image pipeline serve AVIF with a WebP fallback at 960px and 1536px (about 44 / 61 KB and 97 / 128 KB at the quality used in the mockup), lazy-loaded, with width and height set.
- Semantics: a `<section>` with an `<h2>`; a `<form>` with real `<label>`s, `type="email"` for e-mail, required fields marked, and an inline success and error message (no browser alert).
- Tablet (below 75em): the phone layout, with the photo band on top and the text column centred below it; name and e-mail stay side by side down to 56em.
- Build: the source is a high-quality WebP of Levi's photo (`src/assets/coffee.webp`, 1536 × 1024); `<Picture>` serves AVIF and WebP at 960 and 1536px. The masks use the `--mask-opaque` token, because only their alpha counts. Until the form handler exists, the browser checks the fields and the note under the button (a `role="status"` region) then says the form is not connected yet; nothing is sent.

### Footer ("Cropped signature")

- On every page, below the contact section on the homepage.
- **Desktop:** inside the page gutter, 4.5rem top padding with a 1px hairline (`--color-glass-border`, fading to transparent at both ends) 2.75rem from the top. Then a grid: the coffee line on the left and two link columns on the right (4.5rem apart). Then the bottom row 1.25rem below, and 3.5rem bottom padding. About 21.25rem tall at 1280px.
- **Coffee line:** `--font-display` 1.875rem, always two lines ("Er is altijd tijd voor" / "koffie en een kennismaking."), the accent word in italic `--color-accent`.
- **Columns:** mono 0.8125rem `--color-accent` titles ("// pagina's", "// volg mij"). Pages as a mono 0.875rem list, the current page in `--color-ink` with `aria-current="page"`, the others muted. Social: 2.625rem round glass buttons with an 1.125rem LinkedIn (solid "in") and GitHub icon.
- **Bottom row:** the copyright on the left (mono 0.8125rem muted, no version number); the LanguageSwitch and a "Terug naar boven" / "Back to top" link with an arrow-up icon (Iconoir for now) on the right.
- **Signature:** "Broeksma" in `--font-display` italic 18.75rem, `--color-accent` at 15%, behind the bottom row and cut off by the bottom edge (bottom about -0.3em), over a low `--color-glow`. Decorative and `aria-hidden`; the bottom row stays above it.
- **Phone:** no coffee line and no column titles. The page links on one line, and below them the social buttons (left) and the LanguageSwitch (right), together in a liquid-glass card (radius 1.625rem, padding 1.5rem × 1.25rem). Below the card the copyright, then the back-to-top link, centred. The signature at 6.5rem, centred and half cut off by the bottom edge. The footer container must clip (`overflow: hidden`) so the glass card's top margin can't push the signature out of view. 1rem gutter, 3.5rem bottom padding.
- Semantics: `<footer>` with a labelled `<nav>` for the pages; social links have accessible names and open the profiles; the back-to-top link targets the top of the page.
- Glow: a radial gradient on the footer's `::before`, centred 2.5rem below the bottom edge, so it fades out before the top edge and leaves no seam.
- Build: `SiteFooter.astro` is part of `BaseLayout`, so every page has it. The page links come from `navigationLinks()`, the same list as the header, so "cv" and "projecten" appear when those pages exist. The column titles are decorative (`aria-hidden`); the `<nav>` and the social list have their own labels. The footer holds two LanguageSwitches, one per layout, and only one is shown. The back-to-top link points to `#top` on `<body>`. The copyright year is the build year.

### Case study page ("E · Custom")

The page for one project, at `/{locale}/projects/{id}/`. Sections run in this order, with the shared header and footer around them. All copy and the guardrail diagram are placeholders until Levi replaces them. The screenshots are real.

- **CaseStudyHero ("The board"):** about 46rem tall, text left (max 38rem), a large project visual on the right that bleeds about 12rem off the right edge, with a `--color-glow` behind it. Text: breadcrumb in mono (`projecten / {name}`, name in accent), the name as `<h1>` in `--font-display` at `--text-hero` with an italic accent word, a row of glass pills (the latest release version with a pulsing accent dot, then status, context and start date; without a release the status pill takes the dot), a lead paragraph (`--text-lead`, muted, max 36rem), and two Buttons: solid "Bekijk op GitHub" with the GitHub icon (opens in a new tab) and glass "Lees het verhaal" to the first chapter. Under the buttons a mono `--text-label` release line: "// laatste release" in accent, the release date muted, and "bekijk de changelog" with an arrow-up-right icon in accent, linking to the repository's latest release (new tab). Four glass stat tags (value in `--font-display` 2rem, label in mono) sit in a staggered column left of the bullseye, partly over the board. From each tag's right edge a 1px `--color-thread` line runs with one right-angled corner (across, then up or down) to a glowing accent dot on the board, chosen from the stat's number: 1 to 20 its single segment, even numbers up to 40 the double of their half (32 is D16), multiples of 3 up to 60 the treble (33 is T11), 25 the outer bull, and the bullseye for anything else, such as 501+. Live numbers move their dot when they change, also when the browser refreshes them every five minutes. Tags, lines and dots are placed in board coordinates, so the dots stay on their segments at every size; below 80em a tighter layout keeps the tags clear of the hero text. Phone: the visual, its tags and its lines are hidden; the StatsChapter's phone fan with the dartboard behind it follows the text directly and takes the visual's place.
- **Dartboard visual (Dart Analytics):** the app's own backdrop board. The treble and double rings and the bull alternate between `--color-dartboard` (the app's sky blue) and `--color-ink` at 10%; the singles alternate between `--color-ink` at 5% and `--color-dartboard` at 35%, starting with the 20 at the top. The board always uses the dark theme (`color-scheme: dark` on a `--color-bg` disc), so it keeps the app's colours in light mode too. Decorative (`aria-hidden`).
- **StatsChapter:** three phone frames fanned on the left (outer ones rotated ±8° and lowered 2rem, middle one larger and in front, `--color-glow` and the Dartboard visual behind them), and the four stats in a 2 × 2 grid on the right: value in `--font-display` (clamp 3.5–5.5rem, an accent suffix such as the "+" of "501+" in italic accent) and a mono label (`// spelvormen`). When some numbers are live, a note follows under the grid, behind a hairline: a small glowing accent dot, "live uit de repo · bijgewerkt {build date}" in mono `--text-mono-sm` muted, and "bron" with an arrow-up-right icon in accent, linking to the repository. Phone: phones first, smaller and overlapping; stats below in two columns.
- **PhoneFrame:** an iPhone frame drawn in CSS around a screenshot: a titanium-look frame (`--color-device-frame` with `--color-device-edge` highlights), a black bezel (`--color-device-bezel`), side buttons, a Dynamic Island and an accent shadow below. Sizes inside the frame are in container units, so the frame scales with the width the parent sets. A screenshot that is shorter than the screen, such as a bottom sheet, sits at the bottom on `--color-device-screen`. Every screenshot on the site uses this frame and has alt text in both languages.
- **Chapter:** a two-column row (text and visual, equal widths, 4rem gap) with a faint cropped number (`01`, Outfit 800 at `--text-number`, `--color-number`) behind it. Text: mono accent kicker, `<h2>` at `--text-heading` with an italic accent phrase, paragraphs, optional pull quote (display font, 2px accent bar on the left) and an optional list with ringed accent bullets. Chapters alternate sides: the visual is on the right for odd chapters and on the left for even ones. Phone: one column, text first.
  - **01, the problem:** the visual is FactCards: four Cards in a 2 × 2 grid (role, period, status, stack), the first highlighted; mono accent label and the value in `--text-lead` ink. The cropped number sits bottom left, under the text.
  - **02, architecture ("Brede strook", chosen by Levi on 2026-12-12):** a stacked chapter. The text splits over the two columns (kicker, heading and paragraphs left; quote and points right), and the visual runs below it at full width. The visual is the CaseStudyPipeline: a hairline rule, then the steps in one row of glass nodes (name in `--font-display` at `--text-title`, a mono detail) with 2px accent arrows between them and a mono step label below each (`01 · invoer`). The stored steps sit on a `--color-surface` band with a dashed `--color-ring` border; the first of them is highlighted (`--shadow-card-active`). A dashed accent arc with an arrowhead runs over the band from the first stored step to the last, with the replay label above it. Below: a hairline rule, the mono caption left and the footnote (hosting) right. Phone: a vertical rail with ringed dots (the highlighted step filled), name and detail beside each dot, no step labels, the band behind the stored steps and a dashed bracket with an arrowhead on the right in place of the arc; the replay label sits under it.
  - **03:** a diagram in a glass frame with a mono caption below (the guardrail loop).
- **FeatureGrid (04, "Elke pijl telt"):** heading row (kicker and `<h2>`, cropped `04` on the right), then a 4-column grid: four equal feature Cards (a 16rem window on top, 18rem on a phone, with an 11rem PhoneFrame centred in it; the screen's `focus` decides which part of the phone shows, and the cut edges fade out; `<h3>` in display 1.875rem with an accent word, one muted line), then a wide card over three columns (title with the live number of game modes, one line, and the game modes as tags ending in "+N" for the modes not named) and one card beside it. No empty cells. Phone: one column.
- **StackLayers (05):** Chapter with four glass Cards stacked as tilted layers (`rotateX(14deg)`, each shifted 1.5rem to the right of the one above, the second highlighted): mono accent layer name, tools in `--font-display` 1.375rem and one muted line. Phone: shifts of 0.5rem, label above the tools.
- **RoadmapTimeline (06):** text over the full width, then a horizontal 2px line with four steps. Each step: a 1rem ringed dot on the line (the current step filled, glowing and pulsing), a mono accent status (`// nu`, `// volgende`, `// later`, `// ooit`), a title in `--font-display` 1.375rem (later steps muted) and one line. The line is accent up to the current step, then `--color-ring`, fading out at the end. Phone: the line runs vertically on the left.
- **NextProjectCard:** a full-width Card link at the end: mono kicker "// volgend project", a title with an accent word, and a glass "Alle projecten" pill with the arrow-up-right icon. Until a next project or the projects page exists, it points to the projects section on the homepage.
- Motion: the status dot pulses. The current roadmap step is a solid accent dot with a ping: a copy of the dot that grows and fades behind it, so the line never shows through the dot. Both stop under `prefers-reduced-motion`.
- Semantics: one `<h1>` in the hero; each chapter is a `<section>` with an `<h2>` and `aria-labelledby`; stats and facts are description lists; the roadmap is an ordered list; decorative numbers, glows and the board are `aria-hidden`.
- Build: content comes from the `caseStudies` collection (`src/content/case-studies.json`), one entry per project with all text in `nl` and `en`. Screenshots are WebP files in `src/assets/case-studies/{id}/`, rendered with the `Image` component of `astro:assets`. The first three `screens` fill the phone fan; each feature card points to a screen by index, and an optional `focus` (0–100) sets which part of the phone shows in the card. The guardrail diagram is an SVG placeholder in the same folder, rendered inline so it follows the theme. The architecture pipeline is HTML built from the chapter's `pipeline` content (steps, replay label, alt text, caption and footnote).

## Accessibility

- Contrast as above; checked by axe in e2e tests for every page in both languages.
- Focus: `--focus-ring` (2px accent) with `--focus-offset`, on `:focus-visible` everywhere.
- `prefers-reduced-motion` turns animations and transitions off globally.
- Decorative elements (glow, threads, outlined number) are `aria-hidden`. The photo has alt text in both languages.

## Not designed yet

- Motion: no animations or transitions are designed yet.
- The CV page and the projects overview page.
