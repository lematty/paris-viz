import { test, expect, expectDrawn } from "./fixtures";

/** Smoke tests for the /strates building-age map (tiles mocked). */

test("strates loads the footprints, pinned year on the clock", async ({
  page,
}) => {
  const bin = page.waitForResponse(
    (r) => r.url().includes("/strates/buildings.bin") && r.status() === 200,
  );
  await page.goto("/strates?paused=1&t=24");
  await expect(page.locator(".sub")).toContainText("footprints");
  await bin;
  // t=24 clock units → the 1850 anchor of the piecewise timeline
  await expect(page.locator(".flow-clock")).toHaveText("1850");
  await expect(page.locator(".clock-note")).toContainText("standing");
  await expect(page.locator('.viz-links a[href="/vertige"]')).toHaveCount(1);
  await expectDrawn(page);
});

test("the time filter select flips between before and after", async ({
  page,
}) => {
  await page.goto("/strates?paused=1&t=24");
  await expect(page.locator(".sub")).toContainText("footprints");
  await page.locator('select[aria-label="Time filter"]').selectOption("after");
  await expect(page.locator(".clock-note")).toContainText("after");
});

test("story button pins the year at 1914, then offers the other side", async ({
  page,
}) => {
  await page.goto("/strates?paused=1&t=0");
  await expect(page.locator(".sub")).toContainText("footprints");
  await page.locator(".story-btn").click();
  await expect(page.locator(".flow-clock")).toHaveText("1914");
  await expect(page.locator(".clock-note")).toContainText("standing");
  await expect(page.locator('button[aria-label="Play"]')).toBeVisible();
  // frozen at 1914, the button now offers everything built after
  await expect(page.locator(".story-btn")).toContainText("after 1914");
  await page.locator(".story-btn").click();
  await expect(page.locator(".clock-note")).toContainText("after");
});

test("?dir=back starts the sweep backward and the toggle flips it", async ({
  page,
}) => {
  await page.goto("/strates?paused=1&t=24&dir=back");
  await expect(page.locator(".sub")).toContainText("footprints");
  await expect(page.locator(".flow-clock")).toHaveText("1850");
  // rewinding itself is timing-dependent WebGL behavior (untestable in
  // software rendering), so assert the direction STATE and its toggle
  const toggle = page.locator('button[aria-label="Time direction"]');
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await expect(toggle).toHaveText("◀");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await expect(toggle).toHaveText("▶");
});

test("pressing play advances the year", async ({ page }) => {
  await page.goto("/strates?paused=1&t=24");
  await expect(page.locator(".sub")).toContainText("footprints");
  await expect(page.locator(".flow-clock")).toHaveText("1850");
  await page.click('button[aria-label="Play"]');
  await expect(page.locator(".flow-clock")).not.toHaveText("1850");
});
