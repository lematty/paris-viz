import { test as base } from "@playwright/test";

export { expect, type Page } from "@playwright/test";

/**
 * Playwright's `test` with WebGL draw calls stubbed out. Pages of one worker
 * share a GPU process, and a software-rendered frame left in flight by one
 * test blocks `browser.newContext` for the next. Contexts, shaders and buffer
 * uploads stay real.
 */
export const test = base.extend({
  context: async ({ context }, use) => {
    await context.addInitScript(() => {
      const gl = WebGL2RenderingContext.prototype;
      gl.drawArrays = () => {};
      gl.drawArraysInstanced = () => {};
      gl.drawElements = () => {};
      gl.drawElementsInstanced = () => {};
      gl.drawRangeElements = () => {};
    });
    await use(context);
  },
});
