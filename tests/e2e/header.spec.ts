import { expect, test } from "@playwright/test";

test.describe("site header", () => {
  test("links the logo and the current page", async ({ page }) => {
    await page.goto("/nl/");
    const header = page.locator(".site-header");
    await expect(header.getByRole("link", { name: "Levi." })).toHaveAttribute("href", "/nl/");
    await expect(header.getByRole("link", { name: "home" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(header.getByRole("link", { name: "Neem contact op" })).toHaveAttribute(
      "href",
      "/nl/#contact",
    );
  });

  test("switches to the same page in the other language", async ({ page }) => {
    await page.goto("/nl/");
    await page.locator(".site-header").getByRole("link", { name: "English" }).click();
    await expect(page).toHaveURL("/en/");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(
      page.locator(".site-header").getByRole("link", { name: "Nederlands" }),
    ).toHaveAttribute("href", "/nl/");
  });

  test("keeps the chosen theme after a reload", async ({ page }) => {
    await page.goto("/nl/");
    const html = page.locator("html");
    await expect(html).not.toHaveAttribute("data-theme", /.*/);
    await expect(page.getByRole("radio", { name: "Systeem" })).toBeChecked();

    await page.getByRole("radio", { name: "Donker" }).check();
    await expect(html).toHaveAttribute("data-theme", "dark");

    await page.reload({ waitUntil: "commit" });
    await page.waitForSelector("html[data-theme-preference]", { state: "attached" });
    await expect(html).toHaveAttribute("data-theme", "dark");
    await expect(page.getByRole("radio", { name: "Donker" })).toBeChecked();

    await page.getByRole("radio", { name: "Systeem" }).check();
    await page.reload();
    await expect(html).not.toHaveAttribute("data-theme", /.*/);
  });

  test("moves through the themes with the arrow keys", async ({ page }) => {
    await page.goto("/en/");
    await page.getByRole("radio", { name: "System" }).focus();
    await page.keyboard.press("ArrowRight");
    await expect(page.getByRole("radio", { name: "Light" })).toBeChecked();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await page.keyboard.press("ArrowRight");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  });

  test("hides the theme toggle without JavaScript", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("/nl/");
    await expect(page.locator("[data-theme-toggle]")).toBeHidden();
    await context.close();
  });
});

test("the phone header shows only the logo until the menu is built", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/nl/");
  await expect(page.locator(".site-header nav")).toBeHidden();
  await expect(page.locator("[data-theme-toggle]")).toBeHidden();
});
