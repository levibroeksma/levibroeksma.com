# 0012. Design system foundations: tokens, self-hosted fonts and scoped CSS

- **Status:** Accepted
- **Date:** 2026-12-03

## Context

Design leads the code: no styling was allowed before a design was agreed. On 2026-12-03 Levi approved the "Blended portrait" menu bar and hero as the first part of the design system and the input for the first components. That design needs to become code in a way that keeps later components consistent with it.

Three questions follow from it: where design values live, how fonts are loaded, and how components are styled.

## Decision

- **Tokens.** Every colour, font, type size, space, radius and effect is a CSS custom property in `src/styles/tokens.css`. Light and dark themes are equal and use `light-dark()` with `color-scheme`; the system setting decides and `data-theme` on `<html>` overrides it. The token values and component specs are documented in [docs/design-system.md](../design-system.md).
- **Fonts.** Instrument Serif (display), Outfit (body) and Geist Mono (labels and navigation) are self-hosted via Fontsource packages and bundled by Astro. No requests to Google Fonts or another font CDN.
- **Styling.** Scoped `<style>` blocks in Astro components, built only on tokens. `src/styles/global.css` holds true globals only: font imports, tokens, a minimal reset, the focus ring and reduced-motion handling. No utility framework.
- **Enforcement.** Stylelint rejects hex colours, named colours and colour functions (`rgb()`, `hsl()`, `oklch()` and similar) outside `tokens.css`.

## Consequences

- Changing a colour or size is a one-line change in `tokens.css`, and both themes stay in step.
- Self-hosting keeps visitor IP addresses away from font CDNs (GDPR) and avoids a third-party connection on first load.
- Components carry their own CSS, which is easy to read next to the markup but means shared patterns (glass surface, glow) are repeated per component until they are extracted into a shared component.
- Stylelint only enforces colours. Spacing, radius and type sizes from tokens are a review rule, because a lint rule for those would also block legitimate values such as `0`, `100%` and layout calculations.
- The dark accent used as a button fill is slightly darker than the accent used for text (`#3d6af0` versus `#4d7cff`), so white button text meets WCAG AA contrast.

## Alternatives considered

- Tailwind CSS v4 with tokens in `@theme`: fast to build with and well known, but it puts design values in class names across the markup, adds a build dependency, and the design has many one-off effects (glass, glow, masked photo) that would end up as arbitrary values anyway.
- Google Fonts CDN: simplest, but sends visitor data to Google and adds a third-party request.
- A separate CSS-in-JS or preprocessor setup: unnecessary with native nesting, custom properties and `light-dark()` in all target browsers.
