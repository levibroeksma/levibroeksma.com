import { expect, test, type Page } from "@playwright/test";

const release = (version: string) =>
  JSON.stringify({ tag_name: version, published_at: "2026-12-20T09:00:00Z" });

const gameCards = (count: number) =>
  `export const GAME_CARDS = [\n${Array.from(
    { length: count },
    (_, index) => `  {\n    rulesetVersionKey: "GAME_${index}",\n  },\n`,
  ).join("")}];\n`;

async function mockGitHub(page: Page, state: { version: string; modes: number }) {
  let requests = 0;
  await page.route("https://api.github.com/**", (route) => {
    requests += 1;
    return route.fulfill({
      contentType: "application/json",
      headers: { "access-control-allow-origin": "*" },
      body: release(state.version),
    });
  });
  await page.route("https://raw.githubusercontent.com/**", (route) =>
    route.fulfill({
      contentType: "text/plain",
      headers: { "access-control-allow-origin": "*" },
      body: gameCards(state.modes),
    }),
  );
  return () => requests;
}

test.describe("live project data", () => {
  test("the card shows the live version and count, and reads them again after five minutes", async ({
    page,
  }) => {
    await page.clock.install();
    const state = { version: "v9.1.0", modes: 40 };
    const requests = await mockGitHub(page, state);
    await page.goto("/en/");
    const card = page.locator("#projects article[data-live-repository]");
    await expect(card.locator("[data-live-version]")).toHaveText("v9.1.0");
    await expect(card.locator("[data-live-metric='gameModes']")).toHaveText("40");

    state.version = "v9.2.0";
    state.modes = 41;
    await page.clock.runFor(4 * 60 * 1000);
    expect(requests()).toBe(1);
    await page.clock.runFor(60 * 1000 + 30 * 1000);
    await expect(card.locator("[data-live-version]")).toHaveText("v9.2.0");
    await expect(card.locator("[data-live-metric='gameModes']")).toHaveText("41");
  });

  test("the case study updates the version, the numbers, the board and the note", async ({
    page,
  }) => {
    await page.clock.install();
    await mockGitHub(page, { version: "v9.1.0", modes: 32 });
    await page.goto("/en/projects/dart-analytics/");
    await expect(page.locator(".hero [data-live-version]")).toHaveText("v9.1.0");
    await expect(page.locator(".hero [data-live-published]")).toHaveAttribute(
      "datetime",
      "2026-12-20T09:00:00.000Z",
    );
    for (const value of await page.locator("[data-live-metric='gameModes']").all()) {
      await expect(value).toHaveText("32");
    }
    await expect(page.locator("[data-live-rest]")).toHaveText("+23");
    await expect(page.locator("[data-live-source]")).toBeVisible();
    const dot = page.locator(".callouts-wide [data-live-callout] circle");
    await expect(dot).toHaveAttribute("cx", /^-1[0-9]{2}\./);
    await expect(dot).toHaveAttribute("cy", /^9[0-9]\./);
  });

  test("keeps the built values when GitHub can't be reached", async ({ page }) => {
    await page.route("https://api.github.com/**", (route) => route.fulfill({ status: 403 }));
    await page.route("https://raw.githubusercontent.com/**", (route) => route.abort());
    await page.goto("/en/projects/dart-analytics/");
    const value = page.locator(".stats [data-live-metric='gameModes']");
    const built = await value.textContent();
    await page.waitForLoadState("networkidle");
    await expect(value).toHaveText(built ?? "");
  });
});
