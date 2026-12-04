import type { HTMLAttributes } from "astro/types";
import type { Locale } from "@i18n";
import type { IconName } from "./icons";

export interface SectionProps extends HTMLAttributes<"section"> {}

/**
 * Props of the Icon component.
 * @property name - Key in the icon registry.
 */
export interface IconProps extends HTMLAttributes<"svg"> {
  name: IconName;
}

/**
 * Props of the Button component. With `href` it renders a link, else a button.
 * @property variant - `solid` for the main action, `glass` for a second action.
 * @property type - Button type. Not used for links.
 */
export interface ButtonProps extends Omit<HTMLAttributes<"a">, "type"> {
  variant?: "solid" | "glass";
  type?: "button" | "submit" | "reset";
}

/**
 * Props of the LanguageSwitch component.
 * @property locale - Language of the current page.
 * @property path - Page path without the locale prefix, such as `/`.
 */
export interface LanguageSwitchProps {
  locale: Locale;
  path: string;
}

/**
 * Props of the ThemeToggle component.
 * @property locale - Language of the labels.
 * @property name - Radio group name. Must be unique on the page.
 */
export interface ThemeToggleProps {
  locale: Locale;
  name?: string;
}

/**
 * Props of the SiteHeader component.
 * @property locale - Language of the current page.
 * @property path - Page path without the locale prefix, such as `/`.
 */
export interface SiteHeaderProps {
  locale: Locale;
  path: string;
}
