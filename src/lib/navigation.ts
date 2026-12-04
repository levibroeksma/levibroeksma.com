import { localizedPath, useTranslations, type Locale } from "@i18n";

/**
 * A link in the site navigation.
 * @property label - Visible text, in lowercase.
 * @property href - Target URL path.
 * @property current - True for the page that is open.
 */
export interface NavigationLink {
  label: string;
  href: string;
  current: boolean;
}

/** Links to the pages that exist, for the header and the mobile menu. */
export function navigationLinks(locale: Locale, path: string): NavigationLink[] {
  const translate = useTranslations(locale);
  const home = localizedPath(locale);
  return [
    { label: translate("nav.home"), href: home, current: path === "/" },
    { label: translate("nav.contact"), href: `${home}#contact`, current: false },
  ];
}
