import type { Calculation } from "./types";
import { fmt, m2, money } from "../../lib/formatting";
export type Rows = Calculation["rows"];
// Undvik extra paket vid avrundningsfel precis över ett heltal.
export function up(n: number) {
  return Math.ceil(n - 8 * Number.EPSILON * n);
}
export function purchase(rows: Rows, item: string, cost: number): Calculation {
  rows.push(["Total kostnad", money(cost)]);
  return { rows, list: item + "\nTotal kostnad " + money(cost) };
}
export function packages(
  rows: Rows,
  product: string,
  demand: number,
  size: number,
  unitPrice: number,
  net?: number,
) {
  const count = up(demand / size);
  rows.push(
    ["Behov inkl. spill", m2(demand)],
    ["Antal paket", fmt(count)],
    ["Inköpt yta", m2(count * size)],
    ["Överskott efter spill", m2(Math.max(0, count * size - demand))],
  );
  if (net) rows.push(["Kostnad per m² golv", money((count * unitPrice) / net)]);
  return purchase(
    rows,
    product + " – " + fmt(count) + " paket à " + m2(size),
    count * unitPrice,
  );
}
