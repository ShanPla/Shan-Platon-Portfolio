import { defineConfig, devices } from "@playwright/test";

// Browser tests (npm run test:e2e). They build the site and serve it with
// vite preview, then run every test on a desktop and a phone screen. CI uses
// Playwright's own Chromium; locally, PW_CHANNEL=chrome uses the installed
// Chrome instead, with no extra download.
const PORT = 4317;

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  // In CI, annotations on the run plus an HTML report the workflow keeps
  // when a test fails.
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    channel: process.env.PW_CHANNEL,
    reducedMotion: "reduce",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "phone", use: { ...devices["Pixel 7"] } },
  ],
  webServer: {
    command: `npm run build && npx vite preview --port ${PORT} --strictPort --host 127.0.0.1`,
    url: `http://127.0.0.1:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
