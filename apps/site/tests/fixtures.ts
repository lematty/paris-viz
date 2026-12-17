import { test as base, expect, type Page } from "@playwright/test";

export { expect, type Page };

/** Vertices sent to the GPU so far, by canvas. */
type Drawn = { basemap: number; overlay: number };

declare global {
  interface Window {
    drawnVertices: Drawn;
  }
}

const BASEMAP_STYLE = {
  version: 8,
  sources: {},
  layers: [{ id: "background", type: "background", paint: { "background-color": "#0c0c0c" } }],
};

/** Mocks the basemap, counts drawn vertices instead of rasterising them, and fails on browser errors. */
export const test = base.extend<{ errors: string[] }>({
  context: async ({ context }, use) => {
    await context.route("**/tiles.openfreemap.org/**", (route) =>
      route.fulfill({ json: BASEMAP_STYLE }),
    );
    await context.addInitScript(() => {
      window.drawnVertices = { basemap: 0, overlay: 0 };
      const count = (gl: WebGL2RenderingContext, vertices: number) => {
        const { classList } = gl.canvas as HTMLCanvasElement;
        window.drawnVertices[
          classList.contains("maplibregl-canvas") ? "basemap" : "overlay"
        ] += vertices;
      };
      const gl = WebGL2RenderingContext.prototype;
      gl.drawArrays = function (_mode, _first, n) {
        count(this, n);
      };
      gl.drawArraysInstanced = function (_mode, _first, n, instances) {
        count(this, n * instances);
      };
      gl.drawElements = function (_mode, n) {
        count(this, n);
      };
      gl.drawElementsInstanced = function (_mode, n, _type, _offset, instances) {
        count(this, n * instances);
      };
      gl.drawRangeElements = function (_mode, _start, _end, n) {
        count(this, n);
      };
    });
    await use(context);
  },
  errors: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
      page.on("console", (m) => {
        if (m.type() === "error") errors.push(`console: ${m.text()}`);
      });
      await use(errors);
      expect(errors).toEqual([]);
    },
    { auto: true },
  ],
});

/** Waits for the basemap and the visualization's own layers to be drawn. */
export async function expectDrawn(
  page: Page,
  canvases: (keyof Drawn)[] = ["basemap", "overlay"],
) {
  for (const canvas of canvases)
    await expect
      .poll(() => page.evaluate((key) => window.drawnVertices[key], canvas), {
        message: `vertices drawn on the ${canvas} canvas`,
      })
      .toBeGreaterThan(0);
}
