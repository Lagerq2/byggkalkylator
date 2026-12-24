import { describe, expect, it } from "vitest";
import { initialCut } from "./defaults";
import { isCutData } from "./validation";
import { optimize } from "./optimizer";
import type { CutData, Stock } from "./types";

function stock(
  length: string,
  price = "10",
  count = "",
  unit: Stock["unit"] = "board",
): Stock {
  return { length, price, count, unit };
}
function input(patch: Partial<CutData> = {}): CutData {
  return {
    ...initialCut,
    pieces: [{ length: "1200", count: "2" }],
    stock: [stock("2403", "10", "1")],
    ...patch,
  };
}
function plan(patch: Partial<CutData> = {}) {
  const result = optimize(input(patch));
  if (typeof result === "string") throw Error(result);
  return result;
}

describe("Kapoptimering", () => {
  it("räknar bara mellanliggande spår vid exakt passning", () => {
    expect(plan()).toMatchObject({
      cuts: 1,
      waste: 30,
      usable: 0,
      exact: true,
    });
    const short = { stock: [stock("2400", "10", "1")] };
    expect(typeof optimize(input(short))).toBe("string");
    expect(plan({ ...short, kerf: "0" }).utilization).toBe(100);
    expect(plan({ pieces: [{ length: "2403", count: "1" }] }).cuts).toBe(0);
    expect(
      typeof optimize(input({ pieces: [{ length: "2402", count: "1" }] })),
    ).toBe("string");
  });
  it("skiljer på spill, inköpskostnad och antal", () => {
    const options = {
      stock: [
        stock("1200", "20"),
        stock("2500", "18,25"),
        stock("3000", "4,50", "", "meter"),
      ],
    };
    expect(plan(options).list).toBe("2 st × 1200 mm");
    expect(plan({ ...options, goal: "boards" }).list).toBe("1 st × 2500 mm");
    expect(plan({ ...options, goal: "cost" })).toMatchObject({
      cost: 1350,
      list: "1 st × 3000 mm",
    });
  });
  it("respekterar begränsade lager och räknar inte rester som inköp", () => {
    const options = {
      goal: "cost" as const,
      stock: [stock("1200", "5", "1"), stock("1200", "10", "1")],
      remnants: [{ length: "1200", count: "1" }],
    };
    expect(plan(options)).toMatchObject({ purchased: 1, cost: 500 });
    expect(plan({ ...options, remnants: [] })).toMatchObject({
      purchased: 2,
      cost: 1500,
    });
    expect(
      plan({ stock: [], remnants: [{ length: "2403", count: "1" }] }),
    ).toMatchObject({ purchased: 0, cost: 0 });
    expect(
      typeof optimize(
        input({ ...options, pieces: [{ length: "1200", count: "4" }] }),
      ),
    ).toBe("string");
  });
  it("hanterar decimaler och spargräns utan avrundningsfel", () => {
    const x = {
      kerf: "2,5",
      pieces: [{ length: "100,1", count: "1" }],
      stock: [stock("402.6", "")],
    };
    expect(
      plan({ ...x, stock: [stock("402.6", "25"), stock("500", "")] }).cost,
    ).toBe(2500);
    expect(plan(x)).toMatchObject({
      usable: 3000,
      waste: 3025,
      cuts: 1,
      cost: null,
    });
    expect(plan({ ...x, minRest: "300,1" }).usable).toBe(0);
    expect(isCutData(input({ ...x, goal: "cost" }))).toBe(false);
  });
  it("avvisar ogiltiga projekt och orimliga indata", () => {
    expect(isCutData(JSON.parse(JSON.stringify(initialCut)))).toBe(true);
    for (const bad of [
      null,
      { stock: {} },
      { goal: "fast" },
      { kerf: "-1" },
      { kerf: "NaN" },
      { minRest: "0,01" },
      { pieces: [] },
      { stock: [null] },
      { stock: [stock("20", "-1")] },
      { stock: [stock("20", "10", "1.5")] },
      ...["501", "0", "2,2", "1e3", ""].map((count) => ({
        pieces: [{ length: "5", count }],
      })),
    ]) {
      expect(isCutData(bad === null ? null : { ...input(), ...bad })).toBe(
        false,
      );
    }
  });
  it("hittar en exakt fördelning där fallande girig packning missar", () => {
    const result = plan({
      kerf: "0",
      pieces: [6, 5, 3, 2, 2, 2].map((n) => ({
        length: String(n),
        count: "1",
      })),
      stock: [stock("10", "1", "2")],
    });
    expect(result).toMatchObject({ exact: true, waste: 0, purchased: 2 });
  });
  it("bevarar längder, antal, lager och spill för alla mål och båda söklägena", () => {
    for (const goal of ["cost", "boards", "waste"] as const)
      for (let n = 1; n <= 30; n++) {
        const lengths = Array.from(
          { length: n },
          (_, i) => 200 + ((n * 73 + i * 197) % 1700),
        );
        const r = plan({
          goal,
          pieces: lengths.map((length) => ({
            length: String(length),
            count: "1",
          })),
          kerf: "2,7",
          stock: [stock("2400", "5", "2"), stock("3600", "20")],
          remnants: [{ length: "950", count: "3" }],
        });
        expect(r.boards.flatMap((b) => b.parts).sort()).toEqual(
          lengths.map((l) => 10 * l).sort(),
        );
        expect(
          r.boards.filter((b) => b.material.length === 24000).length,
        ).toBeLessThanOrEqual(2);
        expect(r.boards.length - r.purchased).toBeLessThanOrEqual(3);
        if (n > 14) expect(r.exact).toBe(false);
        for (const b of r.boards) {
          expect(b.rest).toBeGreaterThanOrEqual(0);
          expect(
            b.parts.reduce((a, p) => a + p, 0) + b.rest + b.cuts * r.kerf,
          ).toBe(b.material.length);
          expect([b.parts.length, b.parts.length - 1]).toContain(b.cuts);
        }
        expect(r.waste).toBe(
          r.cuts * r.kerf + r.boards.reduce((a, b) => a + b.rest, 0),
        );
        expect(r.usable).toBeLessThanOrEqual(r.waste);
        expect(r.utilization).toBeLessThanOrEqual(100);
      }
  });
});
it("avvisar oväntade uppgifter i importerade kapbitar", () => {
  expect(
    isCutData({
      ...initialCut,
      pieces: [{ length: "1200", count: "1", price: {} }],
    }),
  ).toBe(false);
  expect(isCutData({ ...initialCut, note: "privat" })).toBe(false);
});
