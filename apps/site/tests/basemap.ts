import type { Page } from "@playwright/test";

const STYLE = {
  version: 8,
  sources: {},
  layers: [{ id: "background", type: "background", paint: { "background-color": "#0c0c0c" } }],
};

/** Serves a background-only style in place of the OpenFreeMap basemap. */
export function mockBasemap(page: Page) {
  return page.route("**/tiles.openfreemap.org/**", (route) => route.fulfill({ json: STYLE }));
}
