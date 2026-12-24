import { test, expect, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import worker from "../../edge/ads-worker";
const site = "https://ads.example.org";
const calc = "/kalkylatorer/trall/";
async function intercept(page: Page, failure?: "blocked" | "missing") {
  const external: string[] = [];
  await page.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== site && url.origin !== "https://localhost") {
      external.push(url.href);
      if (url.hostname !== "pagead2.googlesyndication.com")
        return route.abort();
      if (failure === "blocked") return route.abort("blockedbyclient");
      if (failure === "missing")
        return route.fulfill({
          contentType: "application/javascript",
          body: "/* CMP unavailable */",
        });
      return route.fulfill({
        contentType: "application/javascript",
        body: `
 window.pausedAtStart=window.adsbygoogle.pauseAdRequests
 window.__tcfapi=(event,version,callback)=>{
 if(event==="addEventListener"&&version===2) window.decide=(ok)=>callback({cmpStatus:"loaded",gdprApplies:true,tcString:"simulation",eventStatus:"useractioncomplete",purpose:{consents:{1:ok}},vendor:{consents:{755:ok}}},true)
 }`,
      });
    }
    const html = url.pathname.endsWith("/");
    const file = await readFile(
      ".ads-build" + url.pathname + (html ? "index.html" : ""),
    );
    if (!html)
      return route.fulfill({
        body: file,
        contentType: url.pathname.endsWith(".js")
          ? "application/javascript"
          : url.pathname.endsWith(".css")
            ? "text/css"
            : "application/octet-stream",
      });
    const reply = await worker.fetch(new Request(url), {
      ASSETS: {
        fetch: async () =>
          new Response(file, { headers: { "content-type": "text/html" } }),
      },
    });
    await route.fulfill({
      headers: Object.fromEntries(reply.headers),
      body: await reply.text(),
    });
  });
  return external;
}
for (const failure of ["blocked", "missing"] as const)
  test("Ingen annonsering utan CMP – " + failure, async ({ page }) => {
    await intercept(page, failure);
    await page.goto(site + calc);
    await page.waitForSelector("astro-island:not([ssr])");
    await page.locator(".inputs input").first().fill("6");
    await expect(page.locator(".results")).toContainText("18");
    await page.evaluate("window.scrollTo(0,document.body.scrollHeight)");
    await expect(page.locator("ins.display-unit")).toBeHidden();
    expect(await page.evaluate("window.adsbygoogle.pauseAdRequests")).toBe(1);
    expect(await page.evaluate("window.adsbygoogle.length")).toBe(0);
  });
test("inga anrop på lokala adresser, delningar eller sidor utan annonsyta", async ({
  page,
}) => {
  const requests = await intercept(page);
  for (const target of [
    "https://localhost" + calc,
    site + "/",
    site + "/integritet/",
    site + calc + "#projekt=fel",
  ]) {
    await page.goto(target);
    await expect(page.locator("ins.display-unit")).not.toBeVisible();
  }
  expect(requests).toEqual([]);
});
test("samtycke, synlighet, reserverad yta, återkallelse och omräkning", async ({
  page,
}) => {
  const requests = await intercept(page);
  await page.goto(site + calc);
  await page.waitForSelector("astro-island:not([ssr])");
  const unit = page.locator("ins.display-unit");
  await page.waitForFunction("!!window.decide");
  expect(await page.evaluate("window.pausedAtStart")).toBe(1);
  await page.evaluate("window.decide(false)");
  await page.evaluate("window.scrollTo(0,document.body.scrollHeight)");
  const before = await unit.boundingBox();
  expect(before?.width).toBe(page.viewportSize()!.width === 360 ? 300 : 728);
  expect(await page.evaluate("window.adsbygoogle.length")).toBe(0);
  await page.evaluate("window.decide(true)");
  await expect.poll(() => page.evaluate("window.adsbygoogle.length")).toBe(1);
  await expect(unit).toBeVisible();
  expect(await unit.boundingBox()).toEqual(before);
  await page.locator(".inputs input").first().fill("5,5");
  await expect(page.locator(".results")).toContainText("16,5");
  await page.evaluate("window.decide(true);window.decide(false)");
  expect(await page.evaluate("window.adsbygoogle.pauseAdRequests")).toBe(1);
  expect(await page.evaluate("window.adsbygoogle.length")).toBe(1);
  expect(requests).toEqual([
    "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1234567890123456",
  ]);
});
test("Auto Ads utan manuella enheter, ny nonce per svar", async ({ page }) => {
  const requests = await intercept(page);
  const first = await page.goto(site + "/metoder/");
  const second = await page.reload();
  expect(first?.headers()["content-security-policy"]).not.toEqual(
    second?.headers()["content-security-policy"],
  );
  await page.waitForFunction("!!window.decide");
  await page.evaluate("window.decide(true)");
  await expect(page.locator("ins")).toHaveCount(0);
  expect(await page.evaluate("window.adsbygoogle.pauseAdRequests")).toBe(0);
  expect(requests).toHaveLength(2);
});
