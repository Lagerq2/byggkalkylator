import type { Spec } from "../types";
import { field, price, waste, width } from "../fields";
import { up, purchase } from "../purchase";
import { fmt, m2, lm } from "../../../lib/formatting";
export const paneling: Spec = {
  fields: [
    field("cover", "Effektiv täckbredd (mm)", 100, 1, 2000),
    field("stock", "Brädlängd (m)", 4.2, 0.1, 20),
    waste,
    price("lm", 29),
  ],
  group: {
    name: "vägg",
    fields: [
      width,
      field("height", "Höjd (m)", 2.5),
      field("doors", "Dörrar (m²)", 0, 0),
      field("windows", "Fönster (m²)", 0, 0),
    ],
  },
  hint: "Ange sammanlagd öppningsyta per typ och vägg. Täckbredden gäller efter överlapp. Beräkningen förutsätter att kapbitar kan återanvändas.",
  calculate({ cover, stock, waste, price }, _, walls) {
    let gross = 0,
      open = 0;
    for (const [i, w] of walls.entries()) {
      const a = w.width * w.height,
        deduction = w.doors + w.windows;
      if (deduction >= a - 1e-10)
        return "Avdragen måste vara mindre än ytan på vägg " + (i + 1) + ".";
      gross += a;
      open += deduction;
    }
    const net = ((gross - open) * 1000) / cover,
      demand = net * (1 + waste / 100),
      count = up(demand / stock);
    return purchase(
      [
        ["Väggyta", m2(gross)],
        ["Avdrag", m2(open)],
        ["Nettoyta", m2(gross - open)],
        ["Löpmeter", lm(net)],
        ["Spillpåslag", lm(demand - net)],
        ["Inkl. spill", lm(demand)],
        ["Antal brädor", fmt(count)],
        ["Inköp", lm(count * stock)],
      ],
      "Panel " +
        fmt(cover) +
        " mm täckbredd – " +
        fmt(count) +
        " st à " +
        fmt(stock) +
        " m",
      count * stock * price,
    );
  },
};
