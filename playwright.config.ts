import { defineConfig, devices } from "@playwright/test";

// Tests run against the static export in out/, the same files that get deployed.
export default defineConfig({
  testDir: "tests",
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: { baseURL: "http://localhost:4173" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "python3 -m http.server 4173 -d out",
    url: "http://localhost:4173",
    reuseExistingServer: !process.env.CI,
  },
});
