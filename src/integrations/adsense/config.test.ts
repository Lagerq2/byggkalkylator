import { it, expect } from "vitest";
import { configure } from "./config";
const site = new URL("https://ads.example.org");
const env = {
  PUBLIC_AD_MODE: "manual",
  PUBLIC_AD_CLIENT: "ca-pub-1234567890123456",
  PUBLIC_AD_APPROVED: "true",
  PUBLIC_AD_CMP_PUBLISHED: "true",
  PUBLIC_AD_SLOT_CALCULATOR: "1234567890",
  PUBLIC_AD_SLOT_GUIDE: "9876543210",
};
it("håller utveckling och oregistrerade byggen fria från annonser", () => {
  expect(configure(env, site, false).placement("calculator")).toBeUndefined();
  expect(configure({}, site, true).txt).not.toContain("google.com");
  expect(configure({}, site, true).publisher).toBeUndefined();
});
it("kan verifieras utan visning", () => {
  const config = configure(
    { PUBLIC_AD_CLIENT: env.PUBLIC_AD_CLIENT },
    site,
    true,
  );
  expect(config.publisher).toBe(env.PUBLIC_AD_CLIENT);
  expect(config.txt).toBe(
    "google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0\n",
  );
  expect(config.placement("guide")).toBeUndefined();
});
it.each([
  "PUBLIC_AD_APPROVED",
  "PUBLIC_AD_CMP_PUBLISHED",
  "PUBLIC_AD_CLIENT",
  "PUBLIC_AD_SLOT_CALCULATOR",
  "PUBLIC_AD_MODE",
])("stoppar felaktigt %s", (key) => {
  expect(() => configure({ ...env, [key]: "wrong" }, site, true)).toThrow();
});
it.each([
  "http://ads.example.org",
  "https://localhost",
  "https://127.0.0.1",
  "https://byggkalkylatorn.example",
])("stoppar %s", (url) => {
  expect(() => configure(env, new URL(url), true)).toThrow();
});
it("begränsar Auto Ads till guider", () => {
  const auto = configure({ ...env, PUBLIC_AD_MODE: "auto" }, site, true);
  expect(auto.placement("calculator")).toBeUndefined();
  expect(auto.placement("guide")).toEqual({
    origin: site.origin,
    client: env.PUBLIC_AD_CLIENT,
    slot: undefined,
  });
  expect(auto.placement()).toBeUndefined();
  expect(configure(env, site, true).placement("guide")?.slot).toBe(
    env.PUBLIC_AD_SLOT_GUIDE,
  );
});
