import { expect, test } from "@playwright/test";

test.describe("contact section", () => {
  test("has labelled, required fields and an e-mail field", async ({ page }) => {
    await page.goto("/en/");
    const form = page.locator("#contact form");
    await expect(form.getByLabel("name")).toHaveAttribute("required", "");
    await expect(form.getByLabel("email")).toHaveAttribute("type", "email");
    await expect(form.getByLabel("message")).toHaveAttribute("required", "");
    await expect(page.getByRole("img", { name: /coffee cups/ })).toBeVisible();
  });

  test("checks the fields, then shows the message inline", async ({ page }) => {
    await page.goto("/nl/");
    const form = page.locator("#contact form");
    const status = form.getByRole("status");
    await form.getByRole("button", { name: "Plan een koffie" }).click();
    await expect(status).toHaveText("Ik reageer meestal binnen een paar dagen.");
    await expect(page).toHaveURL(/\/nl\/$/);

    await form.getByLabel("naam").fill("Ada");
    await form.getByLabel("e-mail").fill("ada@example.com");
    await form.getByLabel("bericht").fill("Hoi");
    await form.getByRole("button", { name: "Plan een koffie" }).click();
    await expect(status).toHaveText(/nog niet aangesloten/);
    await expect(page).toHaveURL(/\/nl\/$/);
  });

  for (const viewport of [
    { width: 1280, height: 900 },
    { width: 390, height: 844 },
  ]) {
    test(`does not scroll sideways at ${viewport.width}px`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto("/en/#contact");
      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(scrollWidth).toBe(viewport.width);
    });
  }
});
