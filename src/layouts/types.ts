import type { Locale } from "@i18n";

/**
 * Props of BaseLayout.
 *
 * @property title - Page title. The layout adds the site name if the title is different.
 * @property path - Page path without the locale prefix, such as `/` or `/cv/`.
 * @property noindex - Removes the canonical and hreflang links, for pages such as the 404.
 * @property overlayHeader - Lays the header over the first section, for pages that start with the hero.
 */
export interface BaseLayoutProps {
  locale: Locale;
  title: string;
  description?: string;
  path: string;
  noindex?: boolean;
  overlayHeader?: boolean;
}
