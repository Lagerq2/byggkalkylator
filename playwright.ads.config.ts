import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests/adsense",
  outputDir: "test-results-ads",
  workers: 2,
  projects: [
    { name: "desktop", use: { viewport: { width: 1280, height: 840 } } },
    {
      name: "mobile",
      use: { viewport: { width: 360, height: 800 }, isMobile: true },
    },
  ],
});
