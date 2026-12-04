# 0016. Sizes relative to the visitor's font size

- **Status:** Accepted
- **Date:** 2026-12-04

## Context

The design system was written down from mockups drawn in pixels, so most component specs and some tokens used `px`. Pixel sizes ignore the default font size a visitor sets in their browser: text set in `rem` grows, but spacing, controls and radii in `px` don't, and the proportions of the page break. Levi wants the page to keep its proportions at any browser font setting.

## Decision

- Sizes are relative to the visitor's default font size. The root font size is never overridden, so at the default setting 1rem is 16px.
- `rem` for type, spacing, component sizes, radii, max widths, shadows and blur. `em` for media and container query breakpoints, and for offsets tied to an element's own type. Unitless line heights. `%` and `vw` for fluid layout and gradient or mask stops.
- `px` only for hairline widths: 1px borders, 2px lines and focus outlines, which should stay one or two device-independent pixels wide.
- Stylelint's `unit-disallowed-list` blocks `px` outside border, outline and stroke widths and the hairline tokens.
- [docs/design-system.md](../design-system.md) gives every size in `rem`. Pixel widths there only name the viewports the designs were drawn at (390px and 1280px) and image widths.

## Consequences

- At the default font size nothing changes visually: every value is the old pixel value divided by 16.
- With a larger browser font, the whole layout scales together. Breakpoints in `em` move with it, so a larger font switches to the phone layout sooner instead of squeezing the desktop one.
- Values copied from a mockup must be converted (px ÷ 16) before they go into code; the linter catches the ones that aren't.

## Alternatives considered

- Keep `px` and rely on browser zoom: zoom scales pixels too, but the default font size setting does not, and that setting is what many people with low vision use.
- Set `html { font-size: 62.5% }` so 1rem is 10px: easier arithmetic, but every element without its own font size (browser defaults, third-party widgets) then renders at 10px.
