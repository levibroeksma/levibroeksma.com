import type nl from "./nl";

/** Every UI string key. Defined by the Dutch file, the primary language. */
export type UiKey = keyof typeof nl;

/** A complete set of UI strings for one language. */
export type UiStrings = Record<UiKey, string>;
