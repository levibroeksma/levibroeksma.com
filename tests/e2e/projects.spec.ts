import { expect, test } from "@playwright/test";

test.describe("projects section", () => {
  test("lists the featured projects, newest first and highlighted", async ({ page }) => {
    await page.goto("/en/");
    const cards = page.locator("#projects .rail > li > article");
    await expect(cards.locator("h3")).toHaveText([
      "Pollux",
      "levibroeksma.com",
      "Infra dashboards",
      "Web shops",
    ]);
    await expect(cards.first()).toHaveAttribute("data-active", "");
    await expect(cards.first().locator(".meta")).toHaveText("Co-one · 2026 – now");
    await expect(cards.nth(1).locator(".meta")).toHaveText("Own project · 2026");
    await expect(page.locator("#projects .rail")).toHaveAccessibleName("Projects");
  });

  for (const viewport of [
    { width: 1280, height: 900 },
    { width: 390, height: 844 },
  ]) {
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
      await expect.poll(scrollLeft).toBeCloseTo(step, 0);
      await expect(previous).toHaveAttribute("aria-disabled", "false");

      await rail.focus();
      await page.keyboard.press("ArrowLeft");
      await expect.poll(scrollLeft).toBe(0);

      await rail.evaluate((element) => element.scrollTo({ left: element.scrollWidth }));
      await expect(next).toHaveAttribute("aria-disabled", "true");

      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(scrollWidth).toBe(viewport.width);
    });
  }
});
