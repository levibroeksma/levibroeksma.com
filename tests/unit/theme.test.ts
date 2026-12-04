import { afterEach, describe, expect, it, vi } from "vitest";
import {
  applyStoredTheme,
  isThemePreference,
  setThemePreference,
  themeStorageKey,
} from "@lib/theme";

function stubPage(stored: string | null, blocked = false) {
  const root = { dataset: {} as Record<string, string> };
  const items = new Map<string, string>(stored === null ? [] : [[themeStorageKey, stored]]);
  const fail = () => {
    throw new Error("blocked");
  };
  vi.stubGlobal("document", { documentElement: root });
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => (blocked ? fail() : (items.get(key) ?? null)),
    setItem: (key: string, value: string) => (blocked ? fail() : items.set(key, value)),
    removeItem: (key: string) => (blocked ? fail() : items.delete(key)),
  });
  return { root, items };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("isThemePreference", () => {
  it("accepts the three preferences only", () => {
    expect(["system", "light", "dark"].every(isThemePreference)).toBe(true);
    expect(isThemePreference("sepia")).toBe(false);
    expect(isThemePreference(null)).toBe(false);
  });
});

describe("applyStoredTheme", () => {
  it("applies a stored light or dark theme", () => {
    const { root } = stubPage("dark");
    applyStoredTheme(themeStorageKey);
    expect(root.dataset).toEqual({ theme: "dark", themePreference: "dark" });
  });

  it("follows the system without a valid stored theme", () => {
    const { root } = stubPage("sepia");
    applyStoredTheme(themeStorageKey);
    expect(root.dataset).toEqual({ themePreference: "system" });
  });

  it("follows the system when storage is blocked", () => {
    const { root } = stubPage(null, true);
    applyStoredTheme(themeStorageKey);
    expect(root.dataset).toEqual({ themePreference: "system" });
  });

  it("works as a standalone inline script", () => {
    const { root } = stubPage("light");
    const script = `(${applyStoredTheme.toString()})(${JSON.stringify(themeStorageKey)});`;
    new Function(script)();
    expect(root.dataset).toEqual({ theme: "light", themePreference: "light" });
  });
});

describe("setThemePreference", () => {
  it("stores light or dark and clears the stored value for system", () => {
    const { root, items } = stubPage(null);
    setThemePreference("dark");
    expect(root.dataset).toEqual({ theme: "dark", themePreference: "dark" });
    expect(items.get(themeStorageKey)).toBe("dark");
    setThemePreference("system");
    expect(root.dataset).toEqual({ themePreference: "system" });
    expect(items.has(themeStorageKey)).toBe(false);
  });

  it("still applies the theme when storage is blocked", () => {
    const { root } = stubPage(null, true);
    setThemePreference("light");
    expect(root.dataset).toEqual({ theme: "light", themePreference: "light" });
  });
});
