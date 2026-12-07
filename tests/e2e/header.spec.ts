import AxeBuilder from "@axe-core/playwright";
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
    for (const toggle of await page.locator("[data-theme-toggle]").all()) {
      await expect(toggle).toBeHidden();
    }
    await context.close();
  });
});

test.describe("sticky header", () => {
  for (const viewport of [
    { width: 1280, height: 800 },
    { width: 390, height: 844 },
  ]) {
    for (const path of ["/en/", "/en/projects/dart-analytics/"]) {
      test(`stays at the top of ${path} at ${viewport.width}px`, async ({ page }) => {
        await page.setViewportSize(viewport);
        await page.goto(path);
        const header = page.locator(".site-header");
        await expect(header).not.toHaveAttribute("data-scrolled");
        await page.mouse.wheel(0, 1500);
        await expect(header).toHaveAttribute("data-scrolled", "");
        await expect
          .poll(() => header.evaluate((element) => element.getBoundingClientRect().top))
          .toBe(0);
        await expect(header).toBeInViewport();
      });
    }

    test(`lands the contact link below the header at ${viewport.width}px`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto("/en/#contact");
      await expect(page.locator(".site-header")).toHaveAttribute("data-scrolled", "");
      await expect
        .poll(() =>
          page.evaluate(
            () =>
              (document.querySelector("#contact")?.getBoundingClientRect().top ?? 0) -
              (document.querySelector(".site-header")?.getBoundingClientRect().bottom ?? 0),
          ),
        )
        .toBeGreaterThanOrEqual(0);
    });
  }
});

test.describe("mobile menu", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("the phone header shows the logo and the menu button", async ({ page }) => {
    await page.goto("/nl/");
    await expect(page.locator(".site-header-inner .links")).toBeHidden();
    await expect(page.getByRole("button", { name: "menu" })).toBeVisible();
  });

  test("opens as a dialog and closes with the close button and Escape", async ({ page }) => {
    await page.goto("/nl/");
    const menu = page.getByRole("dialog", { name: "Menu" });
    await expect(menu).toBeHidden();

    await page.getByRole("button", { name: "menu" }).click();
    await expect(menu).toBeVisible();
    await expect(menu.getByRole("button", { name: "sluiten" })).toBeFocused();
    await expect(menu.getByRole("link", { name: "home" })).toHaveAttribute("aria-current", "page");
    await expect(menu.getByRole("link", { name: "linkedin" })).toHaveAttribute(
      "href",
      /linkedin\.com/,
    );

    await menu.getByRole("button", { name: "sluiten" }).click();
    await expect(menu).toBeHidden();
    await expect(page.getByRole("button", { name: "menu" })).toBeFocused();

    await page.getByRole("button", { name: "menu" }).click();
    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
  });

  test("closes when a link on the same page is chosen", async ({ page }) => {
    await page.goto("/nl/");
    await page.getByRole("button", { name: "menu" }).click();
    const menu = page.getByRole("dialog", { name: "Menu" });
    await menu.getByRole("link", { name: "contact" }).click();
    await expect(menu).toBeHidden();
    await expect(page).toHaveURL("/nl/#contact");
  });

  test("keeps the theme toggles in the header and the menu in step", async ({ page }) => {
    await page.goto("/en/");
    await page.getByRole("button", { name: "menu" }).click();
    const menu = page.getByRole("dialog", { name: "Menu" });
    await menu.getByRole("radio", { name: "Dark" }).check();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await page.setViewportSize({ width: 1280, height: 720 });
    await expect(menu).toBeHidden();
    await expect(
      page.locator(".site-header .actions").getByRole("radio", { name: "Dark" }),
    ).toBeChecked();
  });

  test("has no detectable accessibility violations when open", async ({ page }) => {
    await page.goto("/nl/");
    await page.getByRole("button", { name: "menu" }).click();
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"])
      .analyze();
    expect(results.violations).toEqual([]);
  });
});
