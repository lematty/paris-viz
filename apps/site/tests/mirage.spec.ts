import { test, expect, expectDrawn, type Page } from "./fixtures";

/** Smoke tests for the /mirage tourist-flats map (tiles mocked). */

const loaded = (page: Page) =>
  expect(page.locator(".sub")).toContainText("Airbnb listings");

test("mirage loads the listings, pinned month on the clock", async ({
  page,
}) => {
  const bin = page.waitForResponse(
    (r) => r.url().includes("/mirage/listings.bin") && r.status() === 200,
  );
  await page.goto("/mirage?paused=1&t=283");
  await loaded(page);
  await bin;
  // t=283 months since January 2000 → August 2023
  await expect(page.locator(".flow-clock")).toHaveText("Aug 2023");
  await expect(page.locator(".clock-note")).toContainText("already present");
  await expect(page.locator(".mirage-legend-row")).toHaveCount(4);
  // each status row explains itself on hover
  await expect(page.locator(".mirage-legend-row").nth(1)).toHaveAttribute(
    "title",
    /number/,
  );
  await expect(page.locator('.viz-links a[href="/strates"]')).toHaveCount(1);
  await expectDrawn(page);
});

test("the legend status filter applies", async ({ page }) => {
  await page.goto("/mirage?paused=1&t=283");
  await loaded(page);
  const rows = page.locator(".mirage-legend-row");
  await rows.nth(1).click();
  await expect(rows.nth(1)).toHaveAttribute("aria-pressed", "true");
  await expect(rows.nth(0)).toHaveClass(/dimmed/);
  // clicking the active row again returns to all statuses
  await rows.nth(1).click();
  await expect(rows.nth(1)).toHaveAttribute("aria-pressed", "false");
  await expect(rows.nth(0)).not.toHaveClass(/dimmed/);
});

test("?statut=sans preselects the unregistered filter", async ({ page }) => {
  await page.goto("/mirage?paused=1&t=283&statut=sans");
  await loaded(page);
  const rows = page.locator(".mirage-legend-row");
  await expect(rows.nth(1)).toHaveAttribute("aria-pressed", "true");
  await expect(rows.nth(3)).toHaveClass(/dimmed/);
});

test("story button pins the median arrival month, then offers the full tide", async ({
  page,
}) => {
  await page.goto("/mirage?paused=1&t=130");
  await loaded(page);
  await expect(page.locator(".story-btn")).toContainText("half of today's");
  await page.locator(".story-btn").click();
  await expect(page.locator('button[aria-label="Play"]')).toBeVisible();
  // pinned at the median, the button now offers the completed sweep
  await expect(page.locator(".story-btn")).toContainText("Back to");
  await page.locator(".story-btn").click();
  await expect(page.locator(".story-btn")).toContainText("half of today's");
});

test("pressing play advances the month", async ({ page }) => {
  await page.goto("/mirage?paused=1&t=283");
  await loaded(page);
  await expect(page.locator(".flow-clock")).toHaveText("Aug 2023");
  await page.click('button[aria-label="Play"]');
  await expect(page.locator(".flow-clock")).not.toHaveText("Aug 2023");
});
