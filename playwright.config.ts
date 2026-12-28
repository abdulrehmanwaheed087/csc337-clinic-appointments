import { defineConfig, devices } from "@playwright/test";

const baseURL = process.env.E2E_BASE_URL ?? "http://localhost:3000";

export default defineConfig({
  testDir: "tests/e2e",
  reporter: "list",
  use: { baseURL, ...devices["Desktop Chrome"], trace: "retain-on-failure" },
  // Needs a production build first (npm run build). Skipped for a remote target.
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : { command: "npm start", url: `${baseURL}/api/health`, reuseExistingServer: true },
});
