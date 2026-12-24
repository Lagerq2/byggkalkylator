import { test, expect } from "@playwright/test";
import { tools } from "../../src/config/calculators";
test("Sök och navigera", async ({ page }) => {
  await page.goto("/");
  await page.locator("#query").fill("farg");
  await expect(page.locator(".cards a:visible")).toHaveCount(1);
  await page.locator(".cards a:visible").click();
  await expect(page).toHaveURL(/farg\/$/);
  await page.locator("#theme").click();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  if (await page.locator("#menu").isVisible())
    await page.locator("#menu").click();
  await page.getByText("Beräkningsguider").click();
  await expect(page).toHaveURL(/metoder\/$/);
});
for (const { slug, name } of tools)
  test(name, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("/kalkylatorer/" + slug + "/");
    await page.waitForSelector("astro-island:not([ssr])");
    await expect(page.locator("h1")).toHaveText(name);
    await expect(page.locator(".results dd").first()).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    const input = page.locator(".inputs input").first();
    const initial = await input.inputValue();
    await input.fill("-2");
    const download = page.getByText("Exportera JSON");
    await expect(download).toBeDisabled();
    await page.getByText("Återställ", { exact: true }).click();
    await expect(input).toHaveValue(initial);
    await expect(download).toBeEnabled();
    expect(errors).toEqual([]);
  });
test("Spara, ladda, exportera och importera", async ({ page }) => {
  await page.goto("/kalkylatorer/golv/");
  await page.waitForSelector("astro-island:not([ssr])");
  const size = page.locator(".inputs input").first();
  await size.fill("2,49");
  await page.getByLabel("Projektnamn").fill("Sovrum");
  await page.getByText("Spara lokalt").click();
  await page.reload();
  await page.getByRole("button", { name: "Ladda", exact: true }).click();
  await expect(size).toHaveValue("2,49");
  const pending = page.waitForEvent("download");
  await page.getByText("Exportera JSON").click();
  const file = await pending;
  await page.getByText("Återställ", { exact: true }).click();
  await page.locator("input[type=file]").setInputFiles(await file.path());
  await expect(size).toHaveValue("2,49");
});

test("Kopiera, dela kapplan och skriv ut", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/kalkylatorer/kapoptimering/");
  await page.waitForSelector("astro-island:not([ssr])");
  const kerf = page.getByLabel("Sågspår (mm)");
  await kerf.fill("3,5");
  await page.getByText("Kopiera inköpslista").click();
  await expect(page.getByText("Inköpslistan kopierades.")).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(
    "mm",
  );
  await page.getByText("Kopiera länk").click();
  await expect(page.getByText("Delningslänken kopierades.")).toBeVisible();
  const link = await page.evaluate(() => navigator.clipboard.readText());
  await page.goto("/");
  await page.goto(link);
  await expect(kerf).toHaveValue("3,5");
  await page.emulateMedia({ media: "print" });
  await expect(page.locator(".actions")).toBeHidden();
  await expect(page.locator(".cut-board").first()).toBeVisible();
  expect((await page.pdf({ format: "A4" })).length).toBeGreaterThan(1000);
});
