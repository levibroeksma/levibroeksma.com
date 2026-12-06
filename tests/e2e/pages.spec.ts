import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const site = "https://levibroeksma.com";

/** Every page template, in both languages. Add new pages here. */
const pages = [
  { locale: "nl", page: "/" },
  { locale: "en", page: "/" },
  { locale: "nl", page: "/projects/dart-analytics/" },
  { locale: "en", page: "/projects/dart-analytics/" },
] as const;

for (const { locale, page: pagePath } of pages) {
  const path = `/${locale}${pagePath}`;
  test.describe(path, () => {
    test("has the right language and metadata", async ({ page }) => {
      await page.goto(path);
      await expect(page.locator("html")).toHaveAttribute("lang", locale);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${site}${path}`);
      await expect(page.locator('link[hreflang="nl"]')).toHaveAttribute(
        "href",
        `${site}/nl${pagePath}`,
      );
      await expect(page.locator('link[hreflang="en"]')).toHaveAttribute(
        "href",
        `${site}/en${pagePath}`,
      );
      await expect(page.locator('link[hreflang="x-default"]')).toHaveAttribute("href", `${site}/`);
    });

    test("starts with a skip link to the content", async ({ page }) => {
      await page.goto(path);
      await page.keyboard.press("Tab");
      const skip = page.locator(".skip-link");
      await expect(skip).toBeFocused();
      await expect(skip).toHaveAttribute("href", "#content");
      await expect(page.locator("main#content")).toHaveCount(1);
    });

    test("opens links to other sites in a new tab", async ({ page }) => {
      await page.goto(path);
      const externalLinks = page.locator('a[href^="http"]');
      expect(await externalLinks.count()).toBeGreaterThan(0);
      for (const link of await externalLinks.all()) {
        await expect(link).toHaveAttribute("target", "_blank");
        await expect(link).toHaveAttribute("rel", "noopener noreferrer");
      }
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
