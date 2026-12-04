// @ts-check
/**
 * Stylelint for CSS and Astro style blocks.
 *
 * Design values live in src/styles/tokens.css only (see docs/design-system.md
 * and ADR 0012). Everywhere else, colours must come from tokens: no hex,
 * named colours or colour functions with literal values.
 *
 * @type {import("stylelint").Config}
 */
export default {
  extends: ["stylelint-config-standard", "stylelint-config-html/astro"],
  rules: {
    // Vite resolves package specifiers in string imports, not in url().
    "import-notation": "string",
    "selector-pseudo-class-no-unknown": [true, { ignorePseudoClasses: ["global"] }],
    "color-no-hex": true,
    "color-named": "never",
    "unit-disallowed-list": [
      ["px"],
      {
        ignoreProperties: {
          px: [
            "/^border(-(top|right|bottom|left|block|inline)(-(start|end))?)?(-width)?$/",
            "/^outline(-width)?$/",
            "stroke-width",
            "/^--border-/",
            "/^--focus-ring$/",
          ],
        },
      },
    ],
    "function-disallowed-list": [
      "rgb",
      "rgba",
      "hsl",
      "hsla",
      "hwb",
      "lab",
      "lch",
      "oklab",
      "oklch",
    ],
  },
  overrides: [
    {
      files: ["src/styles/tokens.css"],
      rules: {
        "color-no-hex": null,
        "color-named": null,
        "function-disallowed-list": null,
      },
    },
  ],
};
