import { describe, expect, it } from "vitest";
import { defaults, evaluate } from "./validation";
import type { Data } from "./types";
import { materials } from "./registry";

function calc(slug: string, changes: Data = {}, count?: number) {
  const spec = materials[slug];
  return evaluate(spec, { ...defaults(spec, count), ...changes });
}
function values(slug: string, changes: Data = {}, count?: number) {
  const result = calc(slug, changes, count);
  expect(result.errors).toEqual({});
  return Object.fromEntries(result.rows);
}

describe.each(Object.keys(materials))("%s", (slug) => {
  it("ger inköpslista med kostnad", () => {
    expect(calc(slug).list).toContain("Total kostnad");
    expect(values(slug, { price: "0" })["Total kostnad"]).toBe("0,00 kr");
  });
  it("avvisar ogiltiga värden och främmande projektfält", () => {
    for (const price of [
      "",
      "-1",
      "1e3",
      "2,3.4",
      "NaN",
      "Infinity",
      "4,00001",
    ]) {
      expect(calc(slug, { price }).list).toBe("");
    }
    for (const data of [
      null,
      [],
      {},
      { ...defaults(materials[slug]), price: 12 },
      { ...defaults(materials[slug]), other: "1" },
    ]) {
      expect(evaluate(materials[slug], data).list).toBe("");
    }
  });
});

it("räknar fogar mellan rader och visar skarvar vid flera längder", () => {
  const trall = calc("trall", {
    width: "2,395",
    stock: "1.2; 2,8",
    waste: "0",
    price: "1",
  });
  expect(trall.layout?.count).toBe(20);
  expect(trall.layout?.cuts).toEqual([2.8]);
  expect(Object.fromEntries(trall.rows)).toMatchObject({
    Löpmeter: "80 lm",
    "Total kostnad": "80,00 kr",
  });
  expect(trall.list).toContain("20 st à 1,2 m");
  expect(calc("trall", { stock: "4;;5" }).list).toBe("");
  expect(calc("trall", { stock: "4", length: "8" }).layout?.cuts).toEqual([4]);
});

it("avrundar efter summering av golv med separata spill", () => {
  const data = { width1: "2", price: "100" };
  expect(values("golv", data, 2)).toMatchObject({
    Golvyta: "20 m²",
    "Behov inkl. spill": "22 m²",
    "Antal paket": "11",
    "Överskott efter spill": "1,1 m²",
    "Kostnad per m² golv": "55,00 kr",
  });
  expect(
    values("golv", { ...data, waste1: "20" }, 2)["Behov inkl. spill"],
  ).toBe("22,8 m²");
  expect(calc("golv", {}, 51).list).toBe("");
});
it("drar av öppningar på rätt vägg", () => {
  expect(
    values("panel", {
      width0: "4",
      doors0: "2",
      waste: "10",
      stock: "4",
      price: "1",
    }),
  ).toMatchObject({
    Löpmeter: "80 lm",
    "Antal brädor": "22",
    "Total kostnad": "88,00 kr",
  });
  expect(calc("panel", { windows1: "7,5" }, 2).list).toBe("");
  expect(values("panel", { windows1: "1", doors0: "2" }, 2)["Nettoyta"]).toBe(
    "12 m²",
  );
});
it("räknar lager och avrundningsspill", () => {
  expect(
    values("gips", { area: "12", layers: "2", waste: "0" })["Antal skivor"],
  ).toBe("8");
  expect(
    values("gips", { area: "12", layers: "2" })[
      "Uppskattat spill inkl. avrundning"
    ],
  ).toBe("3 m²");
  expect(calc("gips", { layers: "1,5" }).list).toBe("");
});
it("räknar burkar och undviker extra burk vid flyttalsfel", () => {
  expect(values("farg")).toMatchObject({
    Färgbehov: "5 l",
    "Antal burkar": "2",
  });
  expect(
    values("farg", { area: "2,1", coats: "1", coverage: "3", size: "0.1" })[
      "Antal burkar"
    ],
  ).toBe("7");
  expect(calc("farg", { coverage: "0" }).list).toBe("");
});
it("omvandlar millimeter till meter för volymen", () => {
  expect(values("isolering")).toMatchObject({
    Volym: "2,85 m³",
    "Antal paket": "8",
    "Överskott efter spill": "2 m²",
  });
});
