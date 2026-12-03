// @ts-check
/**
 * Base Stylelint setup for CSS and Astro style blocks. Rules that enforce
 * design tokens are added with the design system.
 *
 * @type {import("stylelint").Config}
 */
export default {
  extends: ["stylelint-config-standard", "stylelint-config-html/astro"],
};
