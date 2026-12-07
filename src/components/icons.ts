/**
 * An icon in the registry.
 * @property body - SVG markup inside the `<svg>` element.
 * @property viewBox - View box of the body. The default is `0 0 24 24`.
 * @property solid - True for filled marks, such as brand logos. Line icons use the stroke of the Icon component.
 */
export interface IconDefinition {
  body: string;
  viewBox?: string;
  solid?: boolean;
}

/** All icons on the site. Add an icon here when a component needs it. */
export const icons = {
  monitor: { body: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>' },
  "sun-light": {
    body: '<path d="M12 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12Z"/><path d="M22 12h1M12 2V1M12 23v-1M20 20l-1-1M20 4l-1 1M4 20l1-1M4 4l1 1M1 12h1"/>',
  },
  "half-moon": {
    body: '<path d="M3 11.51C3 16.75 7.25 21 12.49 21c3.73 0 6.96-2.15 8.51-5.27-8.51 0-12.73-4.22-12.73-12.73C5.15 4.55 3 7.78 3 11.51Z"/>',
  },
  "arrow-left": { body: '<path d="M21 12H3M3 12l8.5-8.5M3 12l8.5 8.5"/>' },
  "arrow-up": { body: '<path d="M12 20V4M12 4l6 6M12 4l-6 6"/>' },
  "arrow-up-right": { body: '<path d="M6 18 18 6M8.5 6H18v9.5"/>' },
  "arrow-right": { body: '<path d="M3 12h18M21 12l-8.5-8.5M21 12l-8.5 8.5"/>' },
  pause: {
    body: '<path d="M6 18.4V5.6a.6.6 0 0 1 .6-.6h2.8a.6.6 0 0 1 .6.6v12.8a.6.6 0 0 1-.6.6H6.6a.6.6 0 0 1-.6-.6ZM14 18.4V5.6a.6.6 0 0 1 .6-.6h2.8a.6.6 0 0 1 .6.6v12.8a.6.6 0 0 1-.6.6h-2.8a.6.6 0 0 1-.6-.6Z"/>',
  },
  play: {
    body: '<path d="M6.9 4.6a.6.6 0 0 0-.9.52v13.76a.6.6 0 0 0 .9.52l11.47-6.88a.6.6 0 0 0 0-1.04L6.9 4.6Z"/>',
  },
  "coffee-cup": {
    body: '<path d="M17 11.6V15a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6v-3.4a.6.6 0 0 1 .6-.6h12.8a.6.6 0 0 1 .6.6Z"/><path d="M12 9c0-1 .71-2 2.14-2A2.86 2.86 0 0 0 17 4.14V3.5M8 9v-.5a3 3 0 0 1 3-3 2 2 0 0 0 2-2V3M16 11h2.5a2.5 2.5 0 0 1 0 5H17"/>',
  },
  linkedin: {
    body: '<path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45z"/>',
    viewBox: "3 3 18 18",
    solid: true,
  },
  github: {
    body: '<path d="M12 .3a12 12 0 0 0-3.8 23.38c.6.12.82-.26.82-.58v-2.03c-3.34.73-4.04-1.6-4.04-1.6-.55-1.4-1.34-1.77-1.34-1.77-1.08-.74.09-.73.09-.73 1.2.09 1.84 1.24 1.84 1.24 1.07 1.83 2.8 1.3 3.49 1 .1-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.14-.3-.54-1.52.1-3.18 0 0 1-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.28-1.55 3.29-1.23 3.29-1.23.64 1.66.24 2.88.12 3.18a4.65 4.65 0 0 1 1.23 3.22c0 4.61-2.8 5.62-5.48 5.92.42.36.81 1.1.81 2.22v3.29c0 .32.21.7.82.58A12 12 0 0 0 12 .3"/>',
    solid: true,
  },
} satisfies Record<string, IconDefinition>;

export type IconName = keyof typeof icons;
