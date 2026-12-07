import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { turnstileScriptUrl } from "@lib/turnstile";

test.describe("contact section", () => {
  test("has labelled, required fields and an e-mail field", async ({ page }) => {
    await page.goto("/en/");
    const form = page.locator("#contact form");
    await expect(form.getByLabel("name")).toHaveAttribute("required", "");
    await expect(form.getByLabel("email")).toHaveAttribute("type", "email");
    await expect(form.getByLabel("message")).toHaveAttribute("required", "");
    await expect(page.getByRole("img", { name: /coffee cups/ })).toBeVisible();
  });

  test.describe("sending", () => {
    test.beforeEach(async ({ page }) => {
      await page.route(turnstileScriptUrl, (route) =>
        route.fulfill({
          contentType: "text/javascript",
          body: `let solve;
            window.turnstile = {
              render: (container, options) => {
                solve = () => setTimeout(() => options.callback("test-token"));
                if (window.needsTick) {
                  options["before-interactive-callback"]();
                  window.tick = solve;
                } else {
                  solve();
                }
                return "widget";
              },
              reset: () => solve(),
            };`,
        }),
      );
    });

    async function fillForm(page: Page) {
      const form = page.locator("#contact form");
      await form.getByLabel("naam").fill("Ada");
      await form.getByLabel("e-mail").fill("ada@example.com");
      await form.getByLabel("bericht").fill("Hoi");
      return form;
    }

    test("checks the fields, sends the message and confirms it inline", async ({ page }) => {
      const posts: string[] = [];
      await page.route("**/api/contact", async (route) => {
        posts.push(route.request().postData() ?? "");
        await route.fulfill({ json: { status: "sent" } });
      });
      await page.goto("/nl/");
      const form = page.locator("#contact form");
      const status = form.getByRole("status");
      await form.getByRole("button", { name: "Plan een koffie" }).click();
      await expect(status).toHaveText("Ik reageer meestal binnen een paar dagen.");
      expect(posts).toHaveLength(0);

      await fillForm(page);
      await form.getByRole("button", { name: "Plan een koffie" }).click();
      await expect(status).toHaveText(/Bedankt, je bericht is onderweg/);
      expect(posts[0]).toContain("test-token");
      expect(posts[0]).toContain("nl");
      await expect(form.getByLabel("naam")).toHaveValue("");
      const results = await new AxeBuilder({ page }).include("#contact form").analyze();
      expect(results.violations).toEqual([]);
      await expect(page).toHaveURL(/\/nl\/$/);
    });

    test("asks to tick the Turnstile box when it needs one, then sends", async ({ page }) => {
      await page.addInitScript(() => Object.assign(window, { needsTick: true }));
      await page.route("**/api/contact", (route) => route.fulfill({ json: { status: "sent" } }));
      await page.goto("/en/");
      const form = page.locator("#contact form");
      await form.getByLabel("name").fill("Ada");
      await form.getByLabel("email").fill("ada@example.com");
      await form.getByLabel("message").fill("Hi");
      await form.getByRole("button", { name: "Plan a coffee" }).click();
      const status = form.getByRole("status");
      await expect(status).toHaveText(/Tick the box above/);
      await page.waitForTimeout(500);
      await page.evaluate(() => (window as unknown as { tick: () => void }).tick());
      await expect(status).toHaveText(/Thanks, your message is on its way/);
    });

    test("asks to try again, then points to LinkedIn", async ({ page }) => {
      await page.route("**/api/contact", (route) =>
        route.fulfill({ status: 502, json: { status: "failed" } }),
      );
      await page.goto("/nl/");
      const form = await fillForm(page);
      const status = form.getByRole("status");
      const button = form.getByRole("button", { name: "Plan een koffie" });
      await button.click();
      await expect(status).toHaveText("Er ging iets mis. Probeer het nog een keer.");
      await button.click();
      const linkedin = status.getByRole("link", { name: /LinkedIn/ });
      await expect(linkedin).toHaveAttribute("href", "https://www.linkedin.com/in/levibroeksma/");
      await expect(linkedin).toHaveAttribute("target", "_blank");
      await expect(linkedin).toHaveAttribute("rel", "noopener noreferrer");
      await expect(form.getByLabel("naam")).toHaveValue("Ada");
    });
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
