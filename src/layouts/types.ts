import type { Locale } from "@i18n";

/**
 * Props of BaseLayout.
 *
 * @property title - Page title. The layout adds the site name if the title is different.
 * @property path - Page path without the locale prefix, such as `/` or `/cv/`.
 * @property noindex - Removes the canonical and hreflang links, for pages such as the 404.
 */
export interface BaseLayoutProps {
  locale: Locale;
  title: string;
  description?: string;
  path: string;
  noindex?: boolean;
}
