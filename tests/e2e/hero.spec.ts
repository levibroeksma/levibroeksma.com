import { expect, test } from "@playwright/test";

const years = new Date().getFullYear() - 2018 - 1;

test.describe("hero", () => {
  test("shows the name, role and computed years of experience", async ({ page }) => {
    await page.goto("/nl/");
    await expect(page.locator("h1")).toHaveText("Levi Broeksma");
    await expect(page.locator(".hero .role")).toHaveText("// full stack engineer");
    await expect(page.locator(".hero .years")).toHaveText(`${years}+`);
    await expect(page.getByRole("img", { name: "Portret van Levi Broeksma" })).toBeVisible();
  });

  test("links to LinkedIn and GitHub from the follow rail", async ({ page }) => {
    await page.goto("/en/");
    const rail = page.locator(".follow-rail");
    await expect(rail.getByRole("link", { name: "LinkedIn" })).toHaveAttribute(
      "href",
      "https://www.linkedin.com/in/levibroeksma/",
    );
    await expect(rail.getByRole("link", { name: "GitHub" })).toHaveAttribute(
      "href",
      "https://github.com/levibroeksma",
    );
  });

  test("lays the header over the hero", async ({ page }) => {
    await page.goto("/nl/");
    const header = await page.locator(".site-header").boundingBox();
    const hero = await page.locator(".hero").boundingBox();
    expect(hero?.y).toBe(header?.y);
  });

  test("the phone hero hides the follow rail and the years number", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/nl/");
    await expect(page.locator(".follow-rail")).toBeHidden();
    await expect(page.locator(".hero .years")).toBeHidden();
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(scrollWidth).toBe(390);
  });
});
