import type { Locale } from "@i18n";

export interface BaseLayoutProps {
  locale: Locale;
  /** Page title. The site name is appended unless it is the same. */
  title: string;
  description?: string;
  /** Page path without the locale prefix, such as `/` or `/cv/`. */
  path: string;
  /** Leave out canonical and hreflang links, for pages such as the 404. */
  noindex?: boolean;
}
