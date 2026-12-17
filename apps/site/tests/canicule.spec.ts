import { test, expect, expectDrawn } from "./fixtures";

/** Smoke tests for the /canicule heat-island map (tiles mocked). */

test("canicule loads the blocks, night hazard by default", async ({ page }) => {
  const bin = page.waitForResponse(
    (r) => r.url().includes("/canicule/blocks.bin") && r.status() === 200,
  );
  await page.goto("/canicule");
  await expect(page.locator(".sub")).toContainText("blocks");
  await bin;
  const momentToggle = page.locator('button[aria-label="Day or night"]');
  await expect(momentToggle).toHaveAttribute("aria-pressed", "true");
  await expect(momentToggle).toContainText("night");
  await expect(page.locator('.viz-links a[href="/strates"]')).toHaveCount(1);
  await expectDrawn(page);
});

test("the day/night toggle flips the moment", async ({ page }) => {
  await page.goto("/canicule");
  await expect(page.locator(".sub")).toContainText("blocks");
  const momentToggle = page.locator('button[aria-label="Day or night"]');
  await momentToggle.click();
  await expect(momentToggle).toHaveAttribute("aria-pressed", "false");
  await expect(momentToggle).toContainText("day");
});

test("?vue=vuln-jour selects vulnerability by day", async ({ page }) => {
  await page.goto("/canicule?vue=vuln-jour");
  await expect(page.locator(".sub")).toContainText("blocks");
  await expect(page.locator('select[aria-label="Map variable"]')).toHaveValue(
    "vuln",
  );
  await expect(
    page.locator('button[aria-label="Day or night"]'),
  ).toHaveAttribute("aria-pressed", "false");
});

test("story button flips to night vulnerability and back", async ({ page }) => {
  await page.goto("/canicule");
  await expect(page.locator(".sub")).toContainText("blocks");
  await page.locator(".story-btn").click();
  await expect(page.locator('select[aria-label="Map variable"]')).toHaveValue(
    "vuln",
  );
  await expect(page.locator(".story-btn")).toContainText("heat itself");
  await page.locator(".story-btn").click();
  await expect(page.locator('select[aria-label="Map variable"]')).toHaveValue(
    "alea",
  );
});

test("the variable select swaps the legend", async ({ page }) => {
  await page.goto("/canicule");
  await expect(page.locator(".sub")).toContainText("blocks");
  const swatches = () =>
    page.locator(".iso-swatches .iso-swatch").evaluateAll((spans) =>
      spans.map((span) => (span as HTMLElement).style.background),
    );
  const aleaSwatches = await swatches();
  await page
    .locator('select[aria-label="Map variable"]')
    .selectOption("vuln");
  expect(await swatches()).not.toEqual(aleaSwatches);
});
