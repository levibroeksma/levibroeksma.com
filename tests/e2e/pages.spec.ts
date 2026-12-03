import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const site = "https://levibroeksma.com";

/** Every page template, in both languages. Add new pages here. */
const pages = [
  { locale: "nl", path: "/nl/", other: "/en/" },
  { locale: "en", path: "/en/", other: "/nl/" },
] as const;

for (const { locale, path, other } of pages) {
  test.describe(path, () => {
    test("has the right language and metadata", async ({ page }) => {
      await page.goto(path);
      await expect(page.locator("html")).toHaveAttribute("lang", locale);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${site}${path}`);
      await expect(page.locator('link[hreflang="nl"]')).toHaveAttribute("href", `${site}/nl/`);
      await expect(page.locator('link[hreflang="en"]')).toHaveAttribute("href", `${site}/en/`);
      await expect(page.locator('link[hreflang="x-default"]')).toHaveAttribute("href", `${site}/`);
    });

    test("links to the same page in the other language", async ({ page }) => {
      await page.goto(path);
      await page.locator(".language-switcher").click();
      await expect(page).toHaveURL(other);
    });

    test("has a working skip link", async ({ page }) => {
      await page.goto(path);
      await page.keyboard.press("Tab");
      const skipLink = page.locator(".skip-link");
      await expect(skipLink).toBeFocused();
      await expect(skipLink).toBeInViewport();
      await page.keyboard.press("Enter");
      await expect(page.locator("main")).toBeFocused();
    });

    test("has no detectable accessibility violations", async ({ page }) => {
      await page.goto(path);
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"])
        .analyze();
      expect(results.violations).toEqual([]);
    });
  });
}

test("the root redirects to Dutch without the Worker", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL("/nl/", { timeout: 5_000 });
});

for (const path of ["/404.html", "/nl/404.html", "/en/404.html"]) {
  test(`${path} is accessible and not indexed`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(results.violations).toEqual([]);
  });
}
