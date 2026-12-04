import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const sectionIds = ["about", "experience", "stack", "projects", "contact"];
const widths = [390, 768, 900, 1100, 1280, 1600];

test.describe("homepage", () => {
  test("shows the sections in the approved order", async ({ page }) => {
    await page.goto("/nl/");
    const ids = await page
      .locator("main > section[id]")
      .evaluateAll((sections) => sections.map((section) => section.id));
    expect(ids).toEqual(sectionIds);
  });

  test("every link to a part of the page has a target", async ({ page }) => {
    await page.goto("/en/");
    const missing = await page.locator('a[href*="#"]').evaluateAll((links) =>
      links
        .map((link) => new URL((link as HTMLAnchorElement).href))
        .filter((url) => url.pathname === window.location.pathname && url.hash)
        .map((url) => url.hash.slice(1))
        .filter((id) => !document.getElementById(id)),
    );
    expect(missing).toEqual([]);
  });

  for (const width of widths) {
    test(`does not scroll sideways at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/nl/");
      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(scrollWidth).toBe(width);
    });
  }

  for (const theme of ["light", "dark"] as const) {
    test(`has no detectable accessibility violations in the ${theme} theme`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme });
      await page.goto("/en/");
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"])
        .analyze();
      expect(results.violations).toEqual([]);
    });
  }

  test("the tablet hero hides the follow rail and keeps the text clear of the photo", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 900, height: 900 });
    await page.goto("/en/");
    await expect(page.locator(".hero .follow")).toBeHidden();
    const textRight = await page
      .locator(".hero .intro")
      .evaluate((intro) => intro.getBoundingClientRect().right);
    const portraitLeft = await page
      .locator(".hero .portrait")
      .evaluate((portrait) => portrait.getBoundingClientRect().left);
    expect(textRight).toBeLessThanOrEqual(portraitLeft + 40);
  });
});
