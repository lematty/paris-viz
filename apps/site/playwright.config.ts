import { existsSync } from "node:fs";
import { defineConfig } from "@playwright/test";

// On systems where Playwright's bundled Chromium can't run (e.g. NixOS),
// fall back to an installed Brave. CI uses the bundled browser.
const systemBrowser = [
  "/run/current-system/sw/bin/brave",
  "/usr/bin/brave-browser",
].find(existsSync);

export default defineConfig({
  testDir: "tests",
  timeout: 30_000,
  expect: { timeout: 15_000 },
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  use: {
    baseURL: "http://localhost:7835",
    viewport: { width: 1440, height: 900 },
    trace: "on-first-retry",
    launchOptions: {
      // CI runners have no GPU; SwiftShader provides a software WebGL context
      args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
      ...(!process.env.CI && systemBrowser
        ? { executablePath: systemBrowser }
        : {}),
    },
  },
  webServer: {
    command: "pnpm start",
    url: "http://localhost:7835",
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
