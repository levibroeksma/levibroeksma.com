// @ts-check
/**
 * Stylelint enforces the design tokens: colour, type, spacing, radius, shadow,
 * motion and stacking values must come from `var(--…)` custom properties
 * defined in src/styles/tokens.css. See docs/decisions/0012-component-scoped-css.md.
 *
 * @type {import("stylelint").Config}
 */
export default {
  extends: ["stylelint-config-standard", "stylelint-config-html/astro"],
  plugins: ["stylelint-declaration-strict-value"],
  rules: {
    "scale-unlimited/declaration-strict-value": [
      [
        "/color$/",
        "fill",
        "stroke",
        "/^(outline|border(-(top|right|bottom|left|block|inline)(-start|-end)?)?)-width$/",
        "box-shadow",
        "font-family",
        "font-size",
        "font-weight",
        "line-height",
        "/^(margin|padding)/",
        "/^(row-|column-)?gap$/",
        "/^inset/",
        "border-radius",
        "z-index",
        "/^(transition|animation)-(duration|delay|timing-function)$/",
      ],
      {
        ignoreValues: [
          "/^(inherit|initial|unset|revert|revert-layer)$/",
          "/^(currentcolor|transparent|none|auto|normal)$/",
          "0",
        ],
        expandShorthand: true,
        disableFix: true,
        message:
          'Use a design token (var(--…)) from src/styles/tokens.css for "${property}", not a raw value.',
      },
    ],
  },
  overrides: [
    {
      // Tokens are where raw values are defined.
      files: ["src/styles/tokens.css"],
      rules: { "scale-unlimited/declaration-strict-value": null },
    },
    {
      // The reduced-motion override must beat every component, whatever its token.
      files: ["src/styles/global.css"],
      rules: {
        "scale-unlimited/declaration-strict-value": [
          ["/color$/", "font-family", "font-size", "/^(margin|padding)/", "z-index"],
          { ignoreValues: ["/^(inherit|initial|unset|currentcolor|transparent|none|auto)$/", "0"] },
        ],
      },
    },
  ],
};
