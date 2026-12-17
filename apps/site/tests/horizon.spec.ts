import { test, expect, expectDrawn } from "./fixtures";

/** Smoke tests for the /horizon isochrone map (tiles mocked). */

test("horizon loads stations and the matrix, pinned budget on the clock", async ({
  page,
}) => {
  const matrix = page.waitForResponse(
    (r) => r.url().includes("/horizon/matrix.bin") && r.status() === 200,
  );
  await page.goto("/horizon?paused=1&t=45");
  await expect(page.locator(".sub")).toContainText("stations");
  await matrix;
  await expect(page.locator(".flow-clock")).toHaveText("45 min");
  // default origin resolved once stations arrived
  await expect(page.locator(".clock-note")).toContainText(
    "Châtelet - Les Halles",
  );
  await expect(page.locator('.viz-links a[href="/flux"]')).toHaveCount(1);
  await expectDrawn(page);
});

test("?from= sets the origin station", async ({ page }) => {
  await page.goto("/horizon?paused=1&t=30&from=Nation");
  await expect(page.locator(".clock-note")).toContainText("Nation");
});

test("search re-roots the isochrone at the picked station", async ({
  page,
}) => {
  await page.goto("/horizon?paused=1&t=30");
  await expect(page.locator(".sub")).toContainText("stations");
  await page.locator(".horizon-search input").fill("défense");
  const option = page.locator(".search-results li", {
    hasText: "La Défense",
  });
  await option.first().click();
  await expect(page.locator(".clock-note")).toContainText("La Défense");
  await expect(page.locator(".search-results")).toHaveCount(0);
});

test("story button re-roots at Torcy and starts playing", async ({ page }) => {
  await page.goto("/horizon?paused=1&t=30");
  await expect(page.locator(".sub")).toContainText("stations");
  await page.locator(".story-btn").click();
  await expect(page.locator(".clock-note")).toContainText("Torcy");
  await expect(page.locator('button[aria-label="Pause"]')).toBeVisible();
});

test("pressing play advances the travel-time budget", async ({ page }) => {
  await page.goto("/horizon?paused=1&t=10");
  await expect(page.locator(".sub")).toContainText("stations");
  await expect(page.locator(".flow-clock")).toHaveText("10 min");
  await page.click('button[aria-label="Play"]');
  await expect(page.locator(".flow-clock")).not.toHaveText("10 min");
});
