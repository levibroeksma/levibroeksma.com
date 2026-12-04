import { expect, test } from "@playwright/test";

test.describe("site footer", () => {
  test("shows the coffee line, page links and profile links", async ({ page }) => {
    await page.goto("/nl/");
    const footer = page.locator("footer");
    await expect(footer.locator(".coffee")).toHaveText(
      "Er is altijd tijd voorkoffie en een kennismaking.",
    );
    const pages = footer.getByRole("navigation", { name: "Pagina's" });
    await expect(pages.getByRole("link")).toHaveText(["home", "contact"]);
    await expect(pages.getByRole("link", { name: "home" })).toHaveAttribute("aria-current", "page");
    await expect(footer.getByRole("link", { name: "LinkedIn" })).toHaveAttribute(
      "href",
      "https://www.linkedin.com/in/levibroeksma/",
    );
    await expect(footer.getByRole("link", { name: "GitHub" })).toBeVisible();
    await expect(footer.locator(".copyright")).toHaveText(
      `© ${new Date().getFullYear()} Levi Broeksma`,
    );
  });

  test("the back-to-top link returns to the top of the page", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/en/");
    await page.getByRole("link", { name: "Back to top" }).click();
    await expect(page).toHaveURL(/#top$/);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  });

  for (const viewport of [
    { width: 1280, height: 900 },
    { width: 390, height: 844 },
  ]) {
    test(`shows one language switch and does not scroll sideways at ${viewport.width}px`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      await page.goto("/en/");
      await expect(page.locator("footer .language-switch").filter({ visible: true })).toHaveCount(
        1,
      );
      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(scrollWidth).toBe(viewport.width);
    });
  }
});
