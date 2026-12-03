# 0012. Component-scoped CSS with lint-enforced design tokens

- **Status:** Accepted
- **Date:** 2026-12-03

## Context

Most changes to this site are made by coding agents. Agents follow written rules most of the time, but they reliably follow only the rules that fail a check. Styling must therefore have one obvious place for each kind of rule, and design values must be impossible to hard-code by accident.

Levi prefers styles to live next to the component they belong to, with only truly global styles in a global file, as in an SCSS or Tailwind v4 setup.

## Decision

- **Tokens:** `src/styles/tokens.css` holds every design value (colour, type, spacing, radius, motion, stacking) as CSS custom properties, with the light and dark themes. It is the only file with raw design values.
- **Global styles:** `src/styles/global.css` holds a reset, base element styles, focus styles, the reduced-motion rule and a few utilities, such as `.visually-hidden`. It is imported once, in the base layout. It holds no component styles.
- **Component styles:** each component styles itself in its own scoped style block, using tokens. `:global()` is only for styling slotted or rendered Markdown content.
- **Cascade layers:** global styles are in `@layer reset, tokens, base`. Astro's scoped styles are unlayered, so a component style always wins over a global one, whatever its specificity.
- **Enforcement:** Stylelint runs in `pnpm lint` and rejects raw values for colour, type, spacing, borders, radius, shadows, motion and `z-index` outside `tokens.css`, with an error that names the rule to follow.
- No preprocessor and no utility framework for now.

## Consequences

- An agent changing a component reads and edits one file, and can't affect other pages.
- Style changes show up as small CSS diffs on semantic markup, which are easy to review.
- New design values are added to `tokens.css` first, which keeps the design system the single source of truth.
- The token lint rule needs a token for every value, so the scale may need to grow while the design is made.

## Alternatives considered

- **Tailwind v4:** also keeps styles next to the markup and constrains values through its theme, and models write it consistently. Long class strings make diffs harder to review, and it adds a dependency. Revisit when the design is made, especially if the design work produces Tailwind markup: `tokens.css` can become the `@theme` block.
- **SCSS:** variables and nesting are covered by native custom properties and CSS nesting, so a preprocessor adds a build step for little gain.
- **Global stylesheets with BEM classes:** styles end up far from the components, and dead CSS is hard to spot.
