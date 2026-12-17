import { test, expect, expectDrawn } from "./fixtures";

/** Smoke tests for the /crue flood map (tiles mocked, Hub'Eau mocked out). */

test.beforeEach(async ({ page }) => {
  // keep the suite hermetic: no live Seine level in tests
  await page.route("**/hubeau.eaufrance.fr/**", (route) =>
    route.fulfill({ contentType: "application/json", body: '{"data":[]}' }),
  );
});

test("crue loads terrain and buildings, pinned gauge on the clock", async ({
  page,
}) => {
  const water = page.waitForResponse(
    (r) => r.url().includes("/crue/water.bin") && r.status() === 200,
  );
  await page.goto("/crue?paused=1&g=6.1");
  await expect(page.locator(".sub")).toContainText("buildings");
  await water;
  await expect(page.locator(".flow-clock")).toHaveText("6.10 m");
  // 6.10 m is the June 2016 mark
  await expect(page.locator(".clock-note")).toContainText("2016");
  await expect(page.locator('.viz-links a[href="/vertige"]')).toHaveCount(1);
  await expectDrawn(page);
});

test("story button pins the 1910 record, then offers 2016", async ({ page }) => {
  await page.goto("/crue?paused=1&g=1");
  await expect(page.locator(".sub")).toContainText("buildings");
  await page.locator(".story-btn").first().click();
  await expect(page.locator(".flow-clock")).toHaveText("8.62 m");
  await expect(page.locator(".clock-note")).toContainText("1910");
  await expect(page.locator(".story-btn").first()).toContainText("2016");
});

test("pressing play raises the water", async ({ page }) => {
  await page.goto("/crue?paused=1&g=3");
  await expect(page.locator(".sub")).toContainText("buildings");
  await expect(page.locator(".flow-clock")).toHaveText("3.00 m");
  await page.click('button[aria-label="Play"]');
  await expect(page.locator(".flow-clock")).not.toHaveText("3.00 m");
});
