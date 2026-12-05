import type { IconName } from "@components/icons";

/** Attributes that open a link to another site in a new tab, without access to this page. */
export const newTabAttributes = { target: "_blank", rel: "noopener noreferrer" } as const;

/**
 * The profile links in the profile content.
 * @property linkedin - URL of the LinkedIn profile.
 * @property github - URL of the GitHub profile.
 */
export interface ProfileLinks {
  linkedin: string;
  github: string;
}

/**
 * A link to a social profile on another site.
 * @property name - Brand name of the site.
 * @property icon - Icon of the site.
 * @property href - URL of the profile.
 */
export interface SocialLink {
  name: string;
  icon: IconName;
  href: string;
}

/** The social profile links, in display order. */
export function socialLinks(links: ProfileLinks): SocialLink[] {
  return [
    { name: "LinkedIn", icon: "linkedin", href: links.linkedin },
    { name: "GitHub", icon: "github", href: links.github },
  ];
}
