import { test, expect, expectDrawn } from "./fixtures";

/**
 * Smoke tests for the /noctilien frequency map. External services (basemap
 * style, BAN geocoder) are mocked.
 */

const GEO_FIXTURE = {
  type: "FeatureCollection",
  features: [
    {
      type: "Feature",
      geometry: { type: "Point", coordinates: [2.36041, 48.8555] },
      properties: { label: "10 Rue de Rivoli 75004 Paris" },
    },
  ],
};

test.beforeEach(async ({ page }) => {
  await page.route("**/api-adresse.data.gouv.fr/**", (route) =>
    route.fulfill({ json: GEO_FIXTURE }),
  );
});

test("renders the map with heatmap, stops and English-default UI", async ({ page }) => {
  await page.goto("/noctilien");
  await expect(page.locator("h1")).toContainText("Noctilien");
  await expect(page.locator(".viz-tagline")).toHaveText(
    "night-bus frequency",
  );
  await expect(page.locator(".leaflet-container")).toBeVisible();
  await expect(page.locator(".leaflet-overlay-pane canvas")).toBeVisible();
  await expect(page.locator(".leaflet-image-layer").first()).toBeVisible();
  await expectDrawn(page, ["basemap"]);
});

test("address search flies to the result and lists nearest stops", async ({
  page,
}) => {
  await page.goto("/noctilien");
  await page.fill('input[type="search"]', "10 rue de rivoli paris");
  await page.click(".search-results li");
  await expect(page.locator(".target-pin")).toBeVisible();
  await expect(page.locator(".nearest li").first()).toBeVisible();
  expect(page.url()).toContain("q=10+Rue+de+Rivoli");
});

test("night toggle switches to weekend and updates the URL", async ({
  page,
}) => {
  await page.goto("/noctilien");
  const weekend = page.getByRole("radio", { name: "Fri–Sat nights" });
  await weekend.click();
  await expect(weekend).toHaveAttribute("aria-checked", "true");
  await expect(page).toHaveURL(/night=weekend/);
});

test("line highlight from the panel and shareable URL round-trip", async ({
  page,
}) => {
  await page.goto("/noctilien");
  await page.fill('input[type="search"]', "10 rue de rivoli paris");
  await page.click(".search-results li");
  await page.locator(".nearest .line-link").first().click();
  await expect(page.locator(".line-chip")).toBeVisible();
  await expect(page).toHaveURL(/line=N\d+/);

  await page.reload();
  await expect(page.locator(".line-chip")).toBeVisible();
  await expect(page.locator(".nearest li").first()).toBeVisible();
});

test("story button switches to weekend night at Châtelet", async ({ page }) => {
  await page.goto("/noctilien");
  await page.locator(".story-btn").click();
  await expect(
    page.getByRole("radio", { name: "Fri–Sat nights" }),
  ).toHaveAttribute("aria-checked", "true");
  await expect(page.locator(".nearest li").first()).toBeVisible();
  await expect(page.locator(".nearest-header")).toContainText("Châtelet");
  await expect(page).toHaveURL(/night=weekend/);
  // cross-links to the sibling visualizations are present
  await expect(page.locator('.viz-links a[href="/flux"]')).toHaveCount(1);
  await expect(page.locator('.viz-links a[href="/air"]')).toHaveCount(1);
});

test("language toggle switches to French and persists", async ({ page }) => {
  await page.goto("/noctilien");
  await page.getByRole("radio", { name: "FR", exact: true }).click();
  await expect(page.locator(".viz-tagline")).toHaveText("fréquence des bus de nuit");
  await page.reload();
  await expect(page.locator(".viz-tagline")).toHaveText("fréquence des bus de nuit");
});
