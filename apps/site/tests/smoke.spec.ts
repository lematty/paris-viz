import { test, expect, type Page } from "@playwright/test";
import { mockBasemap } from "./basemap";

/**
 * Smoke tests for the flux animated map. The basemap style is mocked
 * (hermetic); the flow data comes from our own public/ directory. Tests pin
 * the page to the smallest mode (tram), paused at a fixed time, and assert
 * on DOM/app state - CI runners rasterize WebGL in software, so painted
 * pixels are deliberately never asserted.
 */

const FLUX_URL = "/flux?modes=tram&paused=1&t=30600";

async function setup(page: Page): Promise<string[]> {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  await mockBasemap(page);
  return errors;
}

const dataReady = (page: Page) =>
  page.waitForFunction(() => !document.querySelector(".mode-loading"), {
    timeout: 60_000,
  });

test("landing page lists the visualizations", async ({ page }) => {
  const errors = await setup(page);
  await page.goto("/");
  await expect(page.locator("h1")).toHaveText("Paris Viz");
  await expect(page.locator(".vt-theme")).toHaveCount(4);
  await expect(page.locator(".vt-item")).toHaveCount(11);
  await expect(page.locator(".vt-sheet-grid a")).toHaveCount(11);
  // hovering a name swaps the preview
  await page.hover('.vt-item:has-text("Crue")');
  await expect(page.locator(".vt-title")).toHaveText("Crue");
  await expect(page.locator(".vt-preview-media img")).toHaveAttribute(
    "src",
    "/thumbs/crue.webp",
  );
  // the preview stays pinned in view while the index scrolls under it
  await page.evaluate(() => window.scrollTo(0, 320));
  await page.hover('.vt-item:has-text("Logis")');
  await expect(page.locator(".vt-title")).toHaveText("Logis");
  await expect(page.locator(".vt-preview-media img")).toBeInViewport({
    ratio: 1,
  });
  await page.click('.vt-item:has-text("Flux")');
  await expect(page).toHaveURL(/\/flux/);
  expect(errors).toEqual([]);
});

test("about page gives sources and methods for every map", async ({
  page,
}) => {
  const errors = await setup(page);
  await page.goto("/about");
  await expect(page.locator("h1")).toHaveText("About the data");
  await expect(page.locator(".vt-ab-entry")).toHaveCount(11);
  await expect(page.locator('.vt-ab-name a[href="/crue"]')).toHaveText("Crue");
  await expect(page.locator("#crue .vt-ab-sources a")).toHaveCount(2);
  await page.click(".vt-brand");
  await expect(page).toHaveURL(/\/$/);
  expect(errors).toEqual([]);
});

test("unknown pages get the 404 with a way back to every map", async ({
  page,
}) => {
  const errors = await setup(page);
  const response = await page.goto("/no-such-page");
  expect(response?.status()).toBe(404);
  await expect(page.locator("h1")).toHaveText("Page not found");
  await expect(page.locator(".vt-nf-grid a")).toHaveCount(11);
  expect(errors).toEqual([]);
});

test("flux loads tram data, pinned time shows on the clock", async ({
  page,
}) => {
  const errors = await setup(page);
  await page.goto(FLUX_URL);
  await dataReady(page);
  await expect(page.locator(".flow-clock")).toHaveText("08:30");
  // meta arrived: trip count in the subtitle, line chips rendered
  await expect(page.locator(".sub")).toContainText("trips");
  expect(await page.locator(".line-pill").count()).toBeGreaterThan(10);
  await expect(page.locator('.viz-links a[href="/air"]')).toHaveCount(1);
  // URL params respected: only Tramway checked
  await expect(
    page.locator('.flow-mode:has-text("Tram") input'),
  ).toBeChecked();
  await expect(
    page.locator('.flow-mode:has-text("Métro") input'),
  ).not.toBeChecked();
  expect(errors).toEqual([]);
});

test("mode checkbox hides its line chips", async ({ page }) => {
  const errors = await setup(page);
  await page.goto(FLUX_URL);
  await dataReady(page);
  await page.locator('.flow-mode:has-text("Tram") input').uncheck();
  await expect(page.locator(".line-pill")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("clicking a line chip solos it, clicking again restores", async ({
  page,
}) => {
  const errors = await setup(page);
  await page.goto(FLUX_URL);
  await dataReady(page);
  const chip = page.locator('.line-pill:has-text("T1")').first();
  await chip.click();
  await expect(chip).toHaveClass(/solo/);
  expect(await page.locator(".line-pill.dimmed").count()).toBeGreaterThan(5);
  await chip.click();
  await expect(page.locator(".line-pill.dimmed")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("bus mode loads meta and the hourly chunks around the clock", async ({
  page,
}) => {
  const errors = await setup(page);
  const chunkResponse = page.waitForResponse(
    (r) => r.url().includes("bus-") && r.status() === 200,
    { timeout: 60_000 },
  );
  await page.goto("/flux?modes=bus&paused=1&t=30600");
  await expect(page.locator('.flow-mode:has-text("Bus") input')).toBeChecked();
  await chunkResponse; // at least one hourly chunk fetched
  // loading indicator eventually clears
  await page.waitForFunction(
    () => !document.querySelector(".mode-loading"),
    { timeout: 120_000 },
  );
  expect(errors).toEqual([]);
});

test("day-type selector reloads data for the chosen day", async ({ page }) => {
  const errors = await setup(page);
  await page.goto(FLUX_URL);
  await dataReady(page);
  const weekdaySub = await page.locator(".sub").textContent();
  const sundayData = page.waitForResponse(
    (r) => r.url().includes("/flow/sunday/tram.json") && r.status() === 200,
    { timeout: 60_000 },
  );
  await page.getByRole("radio", { name: "Sunday" }).click();
  await sundayData;
  await dataReady(page);
  // a different service date (and trip count) shows in the subtitle
  await expect(page.locator(".sub")).not.toHaveText(weekdaySub!);
  expect(errors).toEqual([]);
});

test("pressing play advances the clock", async ({ page }) => {
  test.slow();
  const errors = await setup(page);
  await page.goto(FLUX_URL);
  await dataReady(page);
  await expect(page.locator(".flow-clock")).toHaveText("08:30");
  await page.click('button[aria-label="Play"]');
  // ×60: one real second ≈ one simulated minute
  await expect(page.locator(".flow-clock")).not.toHaveText("08:30", {
    timeout: 60_000,
  });
  expect(errors).toEqual([]);
});
