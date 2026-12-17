import { test, expect, expectDrawn } from "./fixtures";

/** Smoke tests for the /vertige building-heights map (tiles mocked). */

test("vertige loads the buildings, pinned ceiling on the clock", async ({
  page,
}) => {
  const bin = page.waitForResponse(
    (r) => r.url().includes("/vertige/buildings.bin") && r.status() === 200,
  );
  await page.goto("/vertige?paused=1&t=36");
  await expect(page.locator(".sub")).toContainText("buildings");
  await bin;
  // t=36 clock units → an 18 m ceiling
  await expect(page.locator(".flow-clock")).toHaveText("18 m");
  await expect(page.locator(".clock-note")).toContainText("below");
  await expect(page.locator('.viz-links a[href="/flux"]')).toHaveCount(1);
  await expectDrawn(page);
});

test("the ceiling mode select flips the filter direction", async ({
  page,
}) => {
  await page.goto("/vertige?paused=1&t=36");
  await expect(page.locator(".sub")).toContainText("buildings");
  await page.locator('select[aria-label="Ceiling mode"]').selectOption("above");
  await expect(page.locator(".clock-note")).toContainText("above");
});

test("story button pins the ceiling at 37 m and shows what rises above", async ({
  page,
}) => {
  await page.goto("/vertige?paused=1&t=0");
  await expect(page.locator(".sub")).toContainText("buildings");
  await page.locator(".story-btn").click();
  await expect(page.locator(".flow-clock")).toHaveText("37 m");
  await expect(page.locator(".clock-note")).toContainText("above");
  await expect(page.locator('button[aria-label="Play"]')).toBeVisible();
});

test("?dir=down starts the sweep downward and the toggle flips it", async ({
  page,
}) => {
  await page.goto("/vertige?paused=1&t=36&dir=down");
  await expect(page.locator(".sub")).toContainText("buildings");
  await expect(page.locator(".flow-clock")).toHaveText("18 m");
  // descent itself is timing-dependent WebGL behavior (untestable in
  // software rendering), so assert the direction STATE and its toggle
  const toggle = page.locator('button[aria-label="Sweep direction"]');
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await expect(toggle).toHaveText("▼");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await expect(toggle).toHaveText("▲");
});

test("pressing play raises the ceiling", async ({ page }) => {
  await page.goto("/vertige?paused=1&t=20");
  await expect(page.locator(".sub")).toContainText("buildings");
  await expect(page.locator(".flow-clock")).toHaveText("10 m");
  await page.click('button[aria-label="Play"]');
  await expect(page.locator(".flow-clock")).not.toHaveText("10 m");
});
