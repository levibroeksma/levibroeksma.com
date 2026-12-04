import { expect, test } from "@playwright/test";

test.describe("experience section", () => {
  test("lists the roles newest first with dates", async ({ page }) => {
    await page.goto("/nl/");
    const roles = page.locator("#experience ol > li");
    await expect(roles.locator("h3")).toHaveText(["Co-one", "MAPtm", "CM specialist"]);
    await expect(roles.first().locator("time")).toHaveAttribute("datetime", "2026-08");
    await expect(roles.nth(1).locator(".dates")).toHaveText("aug 2021 – aug 2026");
  });

  test("highlights the current role with a now pill", async ({ page }) => {
    await page.goto("/en/");
    const roles = page.locator("#experience ol > li");
    await expect(roles.first()).toHaveAttribute("data-active", "");
    await expect(roles.first().locator(".now")).toHaveText("now");
    await expect(page.locator("#experience li[data-active]")).toHaveCount(1);
  });

  test("the hero CV button leads to this section", async ({ page }) => {
    await page.goto("/en/");
    await page.locator(".hero").getByRole("link", { name: "View my CV" }).click();
    await expect(page).toHaveURL("/en/#experience");
    await expect(page.locator("#experience h2")).toBeInViewport();
  });
});
