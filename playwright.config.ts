import { defineConfig } from "@playwright/test";
const baseURL = "http://localhost:4321";
export default defineConfig({
  testDir: "./tests/e2e",
  workers: 2,
  use: { baseURL, trace: "retain-on-failure" },
  webServer: {
    command: "CI=true npm run preview -- --ignore-lock --port 4321",
    url: baseURL,
    reuseExistingServer: !process.env.CI,
  },
  projects: [
    { name: "desktop", use: { viewport: { width: 1366, height: 850 } } },
    {
      name: "mobile",
      use: {
        viewport: { width: 360, height: 800 },
        isMobile: true,
        hasTouch: true,
      },
    },
  ],
});
