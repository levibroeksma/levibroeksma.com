import { expect, test } from "@playwright/test";

test.describe("about section", () => {
  test("shows one statement as the heading", async ({ page }) => {
    await page.goto("/nl/");
    const heading = page.locator("#about h2");
    await expect(heading).toBeVisible();
    await expect(heading.locator("> span:not([hidden])")).toHaveCount(1);
  });

  test("lists three cards and highlights the first one", async ({ page }) => {
    await page.goto("/en/");
    const cards = page.locator("#about ol > li");
    await expect(cards).toHaveCount(3);
    await expect(cards.locator("h3")).toHaveText([
      "Design and code",
      "Database to pixel",
      "Always time for coffee",
    ]);
    await expect(cards.first()).toHaveAttribute("data-active", "");
  });

  test("highlights the card in the middle of the screen", async ({ page }) => {
    await page.goto("/nl/");
    const second = page.locator("#about ol > li").nth(1);
    await second.evaluate((card) => card.scrollIntoView({ block: "center" }));
    await expect(second).toHaveAttribute("data-active", "");
    await expect(page.locator("#about ol > li[data-active]")).toHaveCount(1);
  });

  test("card titles fit on one line on a phone", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    for (const path of ["/nl/", "/en/"]) {
      await page.goto(path);
      const overflowing = await page
        .locator("#about h3")
        .evaluateAll(
          (titles) =>
            titles.filter(
              (title) =>
                title.getBoundingClientRect().right >
                (title.closest("li")?.getBoundingClientRect().right ?? 0),
            ).length,
        );
      expect(overflowing).toBe(0);
    }
  });
});
