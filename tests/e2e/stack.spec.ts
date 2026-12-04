import { expect, test } from "@playwright/test";

test.describe("stack section", () => {
  test("groups the tools under hidden headings in key order", async ({ page }) => {
    await page.goto("/nl/");
    const groups = page.locator("#stack .groups > li");
    await expect(groups.locator("h3")).toHaveText(["data & cloud", "backend", "frontend", "tools"]);
    await expect(groups.first().locator("li")).toHaveText(["AWS", "MySQL", "MongoDB"]);
    await expect(groups.last().locator("li")).toHaveCount(13);
  });

  for (const viewport of [
    { width: 1280, height: 900 },
    { width: 1100, height: 900 },
    { width: 900, height: 900 },
    { width: 390, height: 844 },
  ]) {
    test(`no two tags overlap at ${viewport.width}px`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto("/en/");
      await page.locator("#stack .orbit").scrollIntoViewIfNeeded();
      const overlaps = await page.locator("#stack .tool").evaluateAll((tools) => {
        const boxes = tools.map((tool) => tool.getBoundingClientRect());
        let count = 0;
        boxes.forEach((first, index) => {
          for (const second of boxes.slice(index + 1)) {
            const apart =
              first.right <= second.left ||
              second.right <= first.left ||
              first.bottom <= second.top ||
              second.bottom <= first.top;
            if (!apart) count += 1;
          }
        });
        return count;
      });
      expect(overlaps).toBe(0);
      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(scrollWidth).toBe(viewport.width);
    });
  }
});
