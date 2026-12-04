export type ClassName = string | false | null | undefined;

/** Joins the truthy class names into one class attribute value. */
export function classNames(...names: ClassName[]): string {
  return names.filter(Boolean).join(" ");
}
