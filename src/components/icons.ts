/**
 * SVG bodies for a 24 × 24 view box. Line icons use the stroke of the Icon
 * component. Add an icon here when a component needs it.
 */
export const icons = {
  monitor: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
  "sun-light":
    '<path d="M12 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12Z"/><path d="M22 12h1M12 2V1M12 23v-1M20 20l-1-1M20 4l-1 1M4 20l1-1M4 4l1 1M1 12h1"/>',
  "half-moon":
    '<path d="M3 11.51C3 16.75 7.25 21 12.49 21c3.73 0 6.96-2.15 8.51-5.27-8.51 0-12.73-4.22-12.73-12.73C5.15 4.55 3 7.78 3 11.51Z"/>',
} as const;

export type IconName = keyof typeof icons;
