import { expect, test } from "@playwright/test";

const firstTagPosition = (page: import("@playwright/test").Page) =>
  page
    .locator("#stack .tool")
    .first()
    .evaluate((tool) => tool.getAttribute("style"));

test.describe("stack section", () => {
  test("groups the tools under hidden headings in key order", async ({ page }) => {
    await page.goto("/nl/");
    const groups = page.locator("#stack .groups > li");
    await expect(groups.locator("h3")).toHaveText(["data & cloud", "backend", "frontend", "tools"]);
    await expect(groups.first().locator("li")).toHaveText([
      "AWS",
      "PostgreSQL",
      "MySQL",
      "MongoDB",
    ]);
    await expect(groups.last().locator("li")).toHaveCount(13);
  });

  test("the tags orbit the core until the visitor pauses them", async ({ page }) => {
    await page.goto("/en/");
    await page.locator("#stack .atom").scrollIntoViewIfNeeded();
    const start = await firstTagPosition(page);
    await expect.poll(() => firstTagPosition(page)).not.toBe(start);

    const pause = page.getByRole("button", { name: "pause" });
    await pause.click();
    await expect(page.getByRole("button", { name: "play" })).toBeVisible();
    const paused = await firstTagPosition(page);
    await page.waitForTimeout(500);
    expect(await firstTagPosition(page)).toBe(paused);
  });

  test("the tags hold still with reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/en/");
    await page.locator("#stack .atom").scrollIntoViewIfNeeded();
    const start = await firstTagPosition(page);
    await page.waitForTimeout(500);
    expect(await firstTagPosition(page)).toBe(start);
    await expect(page.locator("#stack .pause")).toBeHidden();
  });

  for (const viewport of [
    { width: 1280, height: 900 },
    { width: 1100, height: 900 },
    { width: 900, height: 900 },
    { width: 390, height: 844 },
  ]) {
    test(`the atom keeps its size and never widens the page at ${viewport.width}px`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      await page.goto("/en/");
      const atom = page.locator("#stack .atom");
      await atom.scrollIntoViewIfNeeded();
      const box = await atom.boundingBox();
      expect(Math.round(box?.width ?? 0)).toBe(660);
      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(scrollWidth).toBe(viewport.width);
    });
  }
});
