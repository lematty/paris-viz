import { test, expect, expectDrawn } from "./fixtures";

/** Smoke tests for the /air visualization (tiles mocked). */

test("air loads stations and a year series", async ({ page }) => {
  const bin = page.waitForResponse(
    (r) => r.url().includes("/air/no2-2025.bin") && r.status() === 200,
  );
  await page.goto("/air?paused=1&t=200&year=2025");
  await expect(page.locator(".sub")).toContainText("stations");
  await bin;
  // clock shows a date once running (Jan 9 = hour 200)
  await expect(page.locator(".flow-clock")).toContainText("Jan");
  // the displayed rolling-mean window follows the playback speed
  await expect(page.locator(".clock-note")).toHaveText("24 h mean");
  await page.getByLabel("Speed").selectOption("168");
  await expect(page.locator(".clock-note")).toHaveText("7 d mean");
  await page.getByLabel("Speed").selectOption("6");
  await expect(page.locator(".clock-note")).toHaveText("hourly values");
  await expectDrawn(page);
});

test("pollutant and year selectors load the right series", async ({
  page,
}) => {
  await page.goto("/air?paused=1&t=200&year=2025");
  await expect(page.locator(".sub")).toContainText("stations");
  const pmBin = page.waitForResponse(
    (r) => r.url().includes("/air/pm25-2025.bin") && r.status() === 200,
  );
  await page.getByRole("radio", { name: "PM₂.₅" }).click();
  await pmBin;
  const y2020 = page.waitForResponse(
    (r) => r.url().includes("/air/pm25-2020.bin") && r.status() === 200,
  );
  await page.getByRole("radio", { name: "2020" }).click();
  await y2020;
});

test("lockdown story button jumps to March 2020", async ({ page }) => {
  await page.goto("/air?paused=1&t=200&year=2025");
  await expect(page.locator(".sub")).toContainText("stations");
  const y2020 = page.waitForResponse(
    (r) => r.url().includes("/air/no2-2020.bin") && r.status() === 200,
  );
  await page.locator(".story-btn").click();
  await y2020;
  await expect(page.locator(".flow-clock")).toContainText("Mar");
});
