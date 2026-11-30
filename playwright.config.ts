import { defineConfig, devices } from "@playwright/test";

const port = Number(process.env.E2E_PORT ?? 3100);

/**
 * E2E tests run against a production build of the FIXTURE content
 * (tests/fixtures/content) in a separate output folder, so they never depend
 * on — or publish — real editorial content.
 */
export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  use: {
    baseURL: `http://localhost:${port}`,
    trace: "off",
    // Optional: point at a preinstalled Chromium (e.g. in sandboxed environments).
    launchOptions: process.env.PW_CHROMIUM_PATH ? { executablePath: process.env.PW_CHROMIUM_PATH } : undefined,
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  webServer: {
    command: `npm run build:e2e && NEXT_DIST_DIR=.next-e2e npx next start -p ${port}`,
    port,
    timeout: 300_000,
    reuseExistingServer: !process.env.CI,
  },
});
