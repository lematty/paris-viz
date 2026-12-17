import { test, expect, expectDrawn } from "./fixtures";

/** Smoke tests for the /relief ridership spike map (tiles mocked). */

test("relief loads the stations, pinned time on the clock", async ({ page }) => {
  const json = page.waitForResponse(
    (r) => r.url().includes("/relief/stations.json") && r.status() === 200,
  );
  await page.goto("/relief?paused=1&t=30600");
  await expect(page.locator(".sub")).toContainText("stations");
  await json;
  await expect(page.locator(".flow-clock")).toHaveText("08:30");
  await expect(page.locator(".clock-note")).toContainText("weekday");
  await expect(page.locator(".flow-canvas")).toBeVisible();
  await expect(page.locator('.viz-links a[href="/canicule"]')).toHaveCount(1);
  await expectDrawn(page);
});

test("the day select switches the day type", async ({ page }) => {
  await page.goto("/relief?paused=1&t=30600");
  await expect(page.locator(".sub")).toContainText("stations");
  await page.locator('select[aria-label="Day type"]').selectOption("sunday");
  await expect(page.locator(".clock-note")).toContainText("Sunday");
});

test("?day=saturday starts on a Saturday", async ({ page }) => {
  await page.goto("/relief?paused=1&t=30600&day=saturday");
  await expect(page.locator(".sub")).toContainText("stations");
  await expect(page.locator(".clock-note")).toContainText("Saturday");
});

test("story button pins 6pm on a weekday", async ({ page }) => {
  await page.goto("/relief?paused=1&t=0&day=sunday");
  await expect(page.locator(".sub")).toContainText("stations");
  await page.locator(".story-btn").click();
  await expect(page.locator(".flow-clock")).toHaveText("18:00");
  await expect(page.locator(".clock-note")).toContainText("weekday");
  await expect(page.locator('button[aria-label="Play"]')).toBeVisible();
});

test("pressing play advances the clock", async ({ page }) => {
  await page.goto("/relief?paused=1&t=30600");
  await expect(page.locator(".sub")).toContainText("stations");
  await expect(page.locator(".flow-clock")).toHaveText("08:30");
  await page.click('button[aria-label="Play"]');
  await expect(page.locator(".flow-clock")).not.toHaveText("08:30");
});
