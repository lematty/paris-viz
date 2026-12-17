import { test, expect, expectDrawn, type Page } from "./fixtures";

/** Smoke tests for the /logis social-housing map (tiles mocked). */

const loaded = (page: Page) =>
  expect(page.locator(".sub")).toContainText("social dwellings");

test("logis loads the dwellings, pinned year on the clock", async ({
  page,
}) => {
  const bin = page.waitForResponse(
    (r) => r.url().includes("/logis/groups.bin") && r.status() === 200,
  );
  await page.goto("/logis?paused=1&t=28");
  await loaded(page);
  await bin;
  // t=28 on the piecewise timeline is 1945
  await expect(page.locator(".flow-clock")).toHaveText("1945");
  await expect(page.locator(".clock-note")).toContainText("already in service");
  await expect(page.locator(".mirage-legend-row")).toHaveCount(6);
  // each financing row explains itself on hover
  await expect(page.locator(".mirage-legend-row").nth(0)).toHaveAttribute(
    "title",
    /1894/,
  );
  await expect(page.locator('.viz-links a[href="/mirage"]')).toHaveCount(1);
  await expectDrawn(page);
});

test("the legend financing filter applies", async ({ page }) => {
  await page.goto("/logis?paused=1&t=90");
  await loaded(page);
  const rows = page.locator(".mirage-legend-row");
  await rows.nth(0).click();
  await expect(rows.nth(0)).toHaveAttribute("aria-pressed", "true");
  await expect(rows.nth(1)).toHaveClass(/dimmed/);
  // clicking the active row again returns to all categories
  await rows.nth(0).click();
  await expect(rows.nth(0)).toHaveAttribute("aria-pressed", "false");
  await expect(rows.nth(1)).not.toHaveClass(/dimmed/);
});

test("?finan=hbm preselects the pink-belt filter", async ({ page }) => {
  await page.goto("/logis?paused=1&t=90&finan=hbm");
  await loaded(page);
  const rows = page.locator(".mirage-legend-row");
  await expect(rows.nth(0)).toHaveAttribute("aria-pressed", "true");
  await expect(rows.nth(3)).toHaveClass(/dimmed/);
});

test("story button pins the 1935 belt, then offers the whole stock", async ({
  page,
}) => {
  await page.goto("/logis?paused=1&t=0");
  await loaded(page);
  await expect(page.locator(".story-btn")).toContainText("pink belt");
  await page.locator(".story-btn").click();
  await expect(page.locator(".flow-clock")).toHaveText("1935");
  // pinned at the belt, the button now offers today's stock
  await expect(page.locator(".story-btn")).toContainText("Back to today");
  await page.locator(".story-btn").click();
  await expect(page.locator(".story-btn")).toContainText("pink belt");
});

test("pressing play advances the year", async ({ page }) => {
  await page.goto("/logis?paused=1&t=28");
  await loaded(page);
  await expect(page.locator(".flow-clock")).toHaveText("1945");
  await page.click('button[aria-label="Play"]');
  await expect(page.locator(".flow-clock")).not.toHaveText("1945");
});
