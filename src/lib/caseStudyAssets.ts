import type { SvgComponent } from "astro/types";

const modules = import.meta.glob<{ default: SvgComponent }>("/src/assets/case-studies/*/*.svg", {
  eager: true,
});

/**
 * Returns the inline SVG of a case study image, such as a screenshot or a diagram.
 * Inline SVGs follow the colour tokens, so they change with the theme.
 */
export function caseStudyImage(project: string, file: string): SvgComponent {
  const module = modules[`/src/assets/case-studies/${project}/${file}.svg`];
  if (!module) throw new Error(`Missing case study image: ${project}/${file}.svg`);
  return module.default;
}
