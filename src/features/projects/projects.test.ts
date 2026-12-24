import { describe, expect, it, vi } from "vitest";
import { hashPrefix, shareUrl } from "./sharing";
import { maxBytes, readProject, writeProject } from "./serialization";
import { projectNames, storagePrefix } from "./storage";

type Data = { title: string };
const valid = (value: unknown): value is Data =>
  !!value &&
  typeof value === "object" &&
  "title" in value &&
  typeof value.title === "string";
const data = { title: "Ångspärr #1 & 50% + 🏠" };
const slug = "tak";
const json = writeProject(slug, data, valid);

describe("Projekt", () => {
  it("bevarar svenska tecken och specialtecken i JSON och länkar", () => {
    const url = new URL(shareUrl("https://example.org/tak/?a=1#annat", json));
    expect(url.search).toBe("?a=1");
    expect(url.hash.startsWith(hashPrefix)).toBe(true);
    const decoded = decodeURIComponent(url.hash.slice(hashPrefix.length));
    expect(decoded).toBe(json);
    expect(readProject(decoded, slug, valid)).toEqual(data);
  });

  it.each([
    "{",
    "null",
    "[]",
    "{}",
    '{"slug":"tak","version":1}',
    JSON.stringify({ version: 2, slug, data }),
    JSON.stringify({ version: 1, slug, data: { title: 3 } }),
  ])("avvisar %s", (input) => {
    expect(() => readProject(input, slug, valid)).toThrow();
  });

  it("avvisar fel kalkylator före valideringen", () => {
    const check = vi.fn(valid);
    expect(() =>
      readProject(json, "golv", (v): v is Data => check(v)),
    ).toThrow();
    expect(check).not.toHaveBeenCalled();
  });

  it("tillåter inte att serialisering eller storlek gör projektet oläsbart", () => {
    const number = (v: unknown): v is number => typeof v === "number";
    expect(() => writeProject(slug, NaN, number)).toThrow();
    expect(() =>
      writeProject(slug, { title: "ö".repeat(maxBytes / 2) }, valid),
    ).toThrow();
  });

  it("visar bara den aktuella kalkylatorns projekt i svensk namnordning", () => {
    const keys = [
      storagePrefix(slug) + "Övre",
      "annat",
      storagePrefix("tak:1") + "Fel",
      storagePrefix(slug) + "Zink",
    ];
    const storage = {
      length: keys.length,
      key: (i: number) => keys[i],
    } as Storage;
    expect(projectNames(storage, slug)).toEqual(["Zink", "Övre"]);
  });
});
