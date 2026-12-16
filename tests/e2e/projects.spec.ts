import { expect, test } from "@playwright/test";

test.describe("projects section", () => {
  test("lists the featured projects, newest first and highlighted", async ({ page }) => {
    await page.goto("/en/");
    const cards = page.locator("#projects .rail > li > article");
    await expect(cards.locator("h3")).toHaveText(["Dart Analytics", /^More on the way\s*\.$/]);
    await expect(cards.first()).toHaveAttribute("data-active", "");
    await expect(cards.first().locator(".meta")).toHaveText("Own project · 2026 – now");
    await expect(cards.first().getByRole("link", { name: "Dart Analytics" })).toHaveAttribute(
      "href",
      "/en/projects/dart-analytics/",
    );
    await expect(cards.nth(1).locator(".meta")).toHaveText("coming soon");
    await expect(page.locator("#projects .rail")).toHaveAccessibleName("Projects");
  });

  test("makes the whole card one link to the case study", async ({ page }) => {
    await page.goto("/nl/");
    const card = page.locator("#projects .rail > li > article").first();
    await expect(card.getByRole("link")).toHaveCount(1);
    await expect(card.locator(".facts li")).toHaveCount(2);
  });

  test("links the case study to the latest release notes", async ({ page }) => {
    await page.goto("/en/projects/dart-analytics/");
    await expect(page.getByRole("link", { name: /view the changelog/ })).toHaveAttribute(
      "href",
      "https://github.com/levibroeksma/dart-analytics/releases/latest",
    );
  });

  test("hides the controls when every card fits", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/nl/");
    await expect(page.locator("#projects [data-carousel-controls]")).toBeHidden();
  });

  for (const viewport of [{ width: 390, height: 844 }]) {
    test(`the buttons and arrow keys move one card at ${viewport.width}px`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize(viewport);
      await page.goto("/nl/");
      const rail = page.locator("#projects .rail");
      const previous = page.getByRole("button", { name: "Vorig project" });
      const next = page.getByRole("button", { name: "Volgend project" });
      const step = await rail.evaluate((element) => {
        const card = element.firstElementChild as HTMLElement;
        return card.offsetWidth + Number.parseFloat(getComputedStyle(element).columnGap);
      });
      const scrollLeft = () => rail.evaluate((element) => element.scrollLeft);

      await expect(previous).toHaveAttribute("aria-disabled", "true");
      await next.click();
      const range = await rail.evaluate((element) => element.scrollWidth - element.clientWidth);
      await expect.poll(scrollLeft).toBeCloseTo(Math.min(step, range), 0);
      await expect(previous).toHaveAttribute("aria-disabled", "false");

      await rail.focus();
      await page.keyboard.press("ArrowLeft");
      await expect.poll(scrollLeft).toBe(0);

      await previous.dispatchEvent("click");
      await expect.poll(scrollLeft).toBe(0);

      await rail.evaluate((element) => element.scrollTo({ left: element.scrollWidth }));
      await expect(next).toHaveAttribute("aria-disabled", "true");
      const end = await scrollLeft();
      await next.dispatchEvent("click");
      await next.dispatchEvent("click");
      await expect.poll(scrollLeft).toBe(end);

      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(scrollWidth).toBe(viewport.width);
    });
  }

  test("rapid taps on the buttons stop at the first and the last card", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/nl/");
    const rail = page.locator("#projects .rail");
    const previous = page.getByRole("button", { name: "Vorig project" });
    const next = page.getByRole("button", { name: "Volgend project" });
    const range = await rail.evaluate((element) => element.scrollWidth - element.clientWidth);
    const scrollLeft = () => rail.evaluate((element) => element.scrollLeft);

    for (let index = 0; index < 8; index++) await next.dispatchEvent("click");
    await expect.poll(scrollLeft).toBeCloseTo(range, 0);
    await expect(next).toHaveAttribute("aria-disabled", "true");

    for (let index = 0; index < 8; index++) await previous.dispatchEvent("click");
    await expect.poll(scrollLeft).toBe(0);
    await expect(previous).toHaveAttribute("aria-disabled", "true");
  });

  test("a double tap does not zoom the page", async ({ page }) => {
    await page.goto("/nl/");
    await expect(page.locator("html")).toHaveCSS("touch-action", "manipulation");
  });
});
