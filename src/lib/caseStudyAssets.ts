import type { ImageMetadata } from "astro";
import type { SvgComponent } from "astro/types";

const diagrams = import.meta.glob<{ default: SvgComponent }>("/src/assets/case-studies/*/*.svg", {
  eager: true,
});

const screenshots = import.meta.glob<{ default: ImageMetadata }>(
  "/src/assets/case-studies/*/*.webp",
  { eager: true },
);

/**
 * Returns the inline SVG of a case study diagram.
 * Inline SVGs follow the colour tokens, so they change with the theme.
 */
export function caseStudyImage(project: string, file: string): SvgComponent {
  const module = diagrams[`/src/assets/case-studies/${project}/${file}.svg`];
  if (!module) throw new Error(`Missing case study image: ${project}/${file}.svg`);
  return module.default;
}

/**
 * Returns a case study screenshot, for the `Image` component of `astro:assets`.
 */
export function caseStudyScreenshot(project: string, file: string): ImageMetadata {
  const module = screenshots[`/src/assets/case-studies/${project}/${file}.webp`];
  if (!module) throw new Error(`Missing case study screenshot: ${project}/${file}.webp`);
  return module.default;
}
