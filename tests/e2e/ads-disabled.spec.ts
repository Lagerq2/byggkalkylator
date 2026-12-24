import { test, expect } from "@playwright/test";
test("inga externa annonsanrop i standardbygget", async ({ page }) => {
  const external: string[] = [];
  await page.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (url.hostname === "localhost") return route.continue();
    external.push(url.href);
    return route.abort();
  });
  for (const path of [
    "/",
    "/metoder/",
    "/kalkylatorer/trall/",
    "/integritet/",
  ]) {
    await page.goto(path);
    await expect(page.locator("[data-ads-origin],ins.adsbygoogle")).toHaveCount(
      0,
    );
  }
  expect(external).toEqual([]);
});
