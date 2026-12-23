import type { HTMLAttributes } from "astro/types";
import type { CollectionEntry } from "astro:content";
import type { Locale } from "@i18n";
import type { ProfileLinks } from "@lib/externalLinks";
import type { Release } from "@lib/liveData";
import type { NavigationLink } from "@lib/navigation";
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
 * @property size - `sm` for the smaller segments in the mobile menu.
 */
export interface ThemeToggleProps {
  locale: Locale;
  name?: string;
  size?: "md" | "sm";
}

/**
 * Props of the SiteHeader component.
 * @property locale - Language of the current page.
 * @property path - Page path without the locale prefix, such as `/`.
 * @property overlay - True to lay the header over the first section, such as the hero.
 */
export interface SiteHeaderProps {
  locale: Locale;
  path: string;
  overlay?: boolean;
}

/**
 * Props of the MobileMenu component.
 * @property id - Dialog id. The menu button opens it with `commandfor`.
 * @property locale - Language of the current page.
 * @property path - Page path without the locale prefix, such as `/`.
 * @property links - Site navigation links.
 * @property social - Profile URLs for the social links.
 */
export interface MobileMenuProps {
  id: string;
  locale: Locale;
  path: string;
  links: NavigationLink[];
  social: ProfileLinks;
}

/** Props of the PillButton component: the small glass mono pill that opens and closes the menu. */
export interface PillButtonProps extends HTMLAttributes<"button"> {}

/**
 * Position of a StackTag in the hero, as a share of the hero size.
 * @property x - Left edge, such as `56%`.
 * @property y - Top edge, such as `27%`.
 * @property thread - Length of the thread above the tag, such as `10.625rem`.
 * @property phone - Position on phones. Tags without it are hidden on phones.
 */
export interface StackTagPosition {
  x: string;
  y: string;
  thread: string;
  phone?: { x: string; y: string };
}

/**
 * Props of the StackTag component.
 * @property label - Technology name, from content.
 * @property layer - `front` hangs in front of the photo, `back` behind it.
 * @property position - Place in the hero.
 */
export interface StackTagProps {
  label: string;
  layer: "front" | "back";
  position: StackTagPosition;
}

/**
 * Props of the FollowRail component.
 * @property locale - Language of the labels.
 * @property links - Profile URLs.
 */
export interface FollowRailProps {
  locale: Locale;
  links: ProfileLinks;
}

/**
 * Props of the Hero component.
 * @property locale - Language of the page.
 */
export interface HeroProps {
  locale: Locale;
}

/**
 * A text with one phrase in italic accent, such as a statement or a card title.
 * @property lead - Text before the accent phrase.
 * @property accent - The phrase in italic accent.
 * @property trail - Text after the accent phrase, such as a full stop.
 */
export interface AccentPhrase {
  lead: string;
  accent: string;
  trail?: string | undefined;
}

/**
 * Props of the AccentText component.
 * @property text - The text to show.
 */
export interface AccentTextProps {
  text: AccentPhrase;
}

/**
 * Props of the Card component.
 * @property as - Element to render, such as `li` in a list of cards.
 * @property active - Shows the highlighted card style.
 */
export interface CardProps extends HTMLAttributes<"div"> {
  as?: "div" | "li" | "article";
  active?: boolean;
}

/**
 * Props of the AboutSection component.
 * @property locale - Language of the page.
 */
export interface AboutSectionProps {
  locale: Locale;
}

/**
 * Props of the ExperienceSection component.
 * @property locale - Language of the page.
 */
export interface ExperienceSectionProps {
  locale: Locale;
}

/**
 * Props of the StackSection component.
 * @property locale - Language of the page.
 */
export interface StackSectionProps {
  locale: Locale;
}

/**
 * Props of the ProjectsSection component.
 * @property locale - Language of the page.
 */
export interface ProjectsSectionProps {
  locale: Locale;
}

/**
 * Props of the ContactSection component.
 * @property locale - Language of the page.
 */
export interface ContactSectionProps {
  locale: Locale;
}

/**
 * Props of the SiteFooter component.
 * @property locale - Language of the page.
 * @property path - Page path without the locale prefix, such as `/`.
 */
export interface SiteFooterProps {
  locale: Locale;
  path: string;
}

/** The text of one case study in one language, from the `caseStudies` collection. */
export type CaseStudyText = CollectionEntry<"caseStudies">["data"]["nl"];

/**
 * Props of the CaseStudyHero component.
 * @property locale - Language of the page.
 * @property name - Project name, with its accent word.
 * @property repository - URL of the source code.
 * @property text - Case study text in the page language.
 * @property storyTarget - Id of the first chapter, for the "read the story" link.
 * @property release - Latest release of the repository, if GitHub could be reached at build time.
 */
export interface CaseStudyHeroProps {
  locale: Locale;
  name: AccentPhrase;
  repository: string;
  text: CaseStudyText;
  storyTarget: string;
  release?: Release | undefined;
}

/**
 * Props of the PhoneFrame component.
 * @property project - Case study id, for the image folder.
 * @property file - Screenshot file name without extension.
 * @property alt - Description of the screenshot.
 */
export interface PhoneFrameProps extends HTMLAttributes<"figure"> {
  project: string;
  file: string;
  alt: string;
}

/**
 * Props of the CaseStudyStats component.
 * @property project - Case study id, for the image folder.
 * @property text - Case study text in the page language.
 * @property label - Accessible name of the section.
 * @property repository - URL of the source code, where the live numbers come from.
 * @property liveSource - Note under the numbers: `live` shows it at once, `template` holds `{date}` for the time of `datetime`.
 */
export interface CaseStudyStatsProps {
  project: string;
  text: CaseStudyText;
  label: string;
  repository: string;
  liveSource: {
    live: boolean;
    template: string;
    date: string;
    datetime: string;
    sourceLabel: string;
    newTab: string;
  };
}

/**
 * Props of the CaseStudyChapter component: text on one side and a visual in its slot.
 * @property id - Section id, for links to the chapter.
 * @property number - Chapter number, shown as the cropped number.
 * @property kicker - Mono label above the heading, without the `//` prefix.
 * @property heading - Heading with its accent phrase.
 * @property paragraphs - Body text.
 * @property quote - Optional pull quote.
 * @property points - Optional list of points.
 * @property reverse - True to put the visual on the left.
 * @property numberPlacement - `top` on the visual side, `bottom` under the text.
 * @property layout - `split` puts text and visual side by side. `stacked` splits the text in two columns and puts the visual below it at full width.
 */
export interface CaseStudyChapterProps {
  id: string;
  number: number;
  kicker: string;
  heading: AccentPhrase;
  paragraphs: string[];
  quote?: string | undefined;
  points?: string[] | undefined;
  reverse?: boolean;
  numberPlacement?: "top" | "bottom";
  layout?: "split" | "stacked";
}

/**
 * Props of the FactCards component.
 * @property facts - Label and value of each fact.
 */
export interface FactCardsProps {
  facts: CaseStudyText["facts"];
}

/**
 * Props of the CaseStudyDiagram component.
 * @property project - Case study id, for the image folder.
 * @property diagram - Diagram file, alt text and caption.
 */
export interface CaseStudyDiagramProps {
  project: string;
  diagram: NonNullable<CaseStudyText["chapters"][number]["diagram"]>;
}

/**
 * Props of the CaseStudyPipeline component.
 * @property pipeline - Steps, replay label, alt text, caption and footnote.
 */
export interface CaseStudyPipelineProps {
  pipeline: NonNullable<CaseStudyText["chapters"][number]["pipeline"]>;
}

/**
 * Props of the FeatureGrid component.
 * @property id - Section id, for links to the section.
 * @property project - Case study id, for the image folder.
 * @property repository - URL of the source code, where the live numbers come from.
 * @property text - Case study text in the page language.
 */
export interface FeatureGridProps {
  id: string;
  project: string;
  repository: string;
  text: CaseStudyText;
}

/**
 * Props of the StackLayers component.
 * @property layers - The layers of the stack, top first.
 */
export interface StackLayersProps {
  layers: CaseStudyText["stack"]["layers"];
}

/**
 * Props of the RoadmapTimeline component.
 * @property id - Section id, for links to the section.
 * @property number - Chapter number, shown as the cropped number.
 * @property roadmap - Roadmap text and steps.
 */
export interface RoadmapTimelineProps {
  id: string;
  number: number;
  roadmap: CaseStudyText["roadmap"];
}

/**
 * Props of the NextProjectCard component.
 * @property next - Card text.
 * @property href - Link target.
 */
export interface NextProjectCardProps {
  next: CaseStudyText["next"];
  href: string;
}
