export const themePreferences = ["system", "light", "dark"] as const;
export type ThemePreference = (typeof themePreferences)[number];
export const themeStorageKey = "theme";

export function isThemePreference(value: unknown): value is ThemePreference {
  return typeof value === "string" && (themePreferences as readonly string[]).includes(value);
}

/**
 * Applies the stored theme before the first paint. It runs as an inline
 * script in `<head>`, so it must not use imports or other module values.
 */
export function applyStoredTheme(storageKey: string): void {
  let stored: string | null = null;
  try {
    stored = localStorage.getItem(storageKey);
  } catch {
    // Storage can be blocked. The theme then follows the system.
  }
  const root = document.documentElement;
  const preference = stored === "light" || stored === "dark" ? stored : "system";
  if (preference !== "system") root.dataset["theme"] = preference;
  root.dataset["themePreference"] = preference;
}

/** Sets the theme on `<html>` and stores the choice on the device. */
export function setThemePreference(preference: ThemePreference): void {
  const root = document.documentElement;
  if (preference === "system") delete root.dataset["theme"];
  else root.dataset["theme"] = preference;
  root.dataset["themePreference"] = preference;
  try {
    if (preference === "system") localStorage.removeItem(themeStorageKey);
    else localStorage.setItem(themeStorageKey, preference);
  } catch {
    // Storage can be blocked. The choice then lasts for this page only.
  }
}

/** Connects every theme toggle on the page and keeps them in step. */
export function initThemeToggles(): void {
  const radios = [...document.querySelectorAll<HTMLInputElement>("[data-theme-toggle] input")];
  const sync = (preference: string) => {
    for (const radio of radios) radio.checked = radio.value === preference;
  };
  sync(document.documentElement.dataset["themePreference"] ?? "system");
  for (const radio of radios) {
    radio.addEventListener("change", () => {
      if (!radio.checked || !isThemePreference(radio.value)) return;
      setThemePreference(radio.value);
      sync(radio.value);
    });
  }
}
