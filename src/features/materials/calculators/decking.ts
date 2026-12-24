import type { Spec } from "../types";
import { field, price, waste, length, width } from "../fields";
import { type Rows, up, purchase } from "../purchase";
import { fmt, m2, lm } from "../../../lib/formatting";
export const decking: Spec = {
  fields: [
    length,
    width,
    field("board", "Brädbredd (mm)", 115, 10, 1000),
    field("gap", "Mellanrum (mm)", 5, 0, 50),
    {
      key: "stock",
      label: "Brädlängder (m)",
      initial: "3,6; 4,2; 4,8",
      min: 0.1,
      max: 20,
      lengths: true,
    },
    waste,
    price("lm", 24),
  ],
  hint: "Skilj längder med semikolon. Brädorna följer längden. Varje rad börjar med längsta tillgängliga bräda tills en sista bräda räcker. Då väljs kortaste som passar. Kaprester återanvänds inte. Spillpåslaget ger extra hela brädor.",
  calculate({ length, width, board, gap, waste, price }, lengths) {
    const pitch = board + gap,
      count = up((width * 1000 + gap) / pitch);
    const stock = [...new Set(lengths)].sort((a, b) => a - b);
    const longest = stock[stock.length - 1];
    const full = up(length / longest) - 1,
      last = length - full * longest;
    const end = stock.find((s) => s >= last - 1e-10) ?? longest;
    const rows: Rows = [
      ["Yta", m2(length * width)],
      ["Rader", fmt(count)],
      ["Löpmeter", lm(length * count)],
      ["Kapspill", lm(Math.max(0, (end - last) * count))],
    ];
    let total = 0;
    const list: string[] = [];
    for (const size of stock) {
      const base =
        count * ((size === longest ? full : 0) + (size === end ? 1 : 0));
      if (!base) continue;
      const qty = up(base * (1 + waste / 100));
      total += qty * size;
      rows.push(["Brädor à " + fmt(size) + " m", fmt(qty) + " st"]);
      list.push(fmt(qty) + " st à " + fmt(size) + " m");
    }
    rows.push(["Inköp inkl. spill", lm(total)]);
    const result = purchase(
      rows,
      "Trall " +
        fmt(board) +
        " mm\n" +
        list.join("\n") +
        "\nTotalt " +
        lm(total),
      total * price,
    );
    result.layout = {
      width,
      length,
      pitch,
      board,
      count,
      cuts: Array.from({ length: full }, (_, i) => (i + 1) * longest),
    };
    return result;
  },
};
