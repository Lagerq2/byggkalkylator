import type { Spec } from "../types";
import { field, price, waste, area } from "../fields";
import { up, purchase } from "../purchase";
import { fmt, m2 } from "../../../lib/formatting";
export const drywall: Spec = {
  fields: [
    area,
    field("layers", "Antal lager", 1, 1, 20, true),
    field("width", "Skivbredd (mm)", 1200, 100, 5000),
    field("length", "Skivlängd (mm)", 2500, 100, 10000),
    waste,
    price("skiva", 139),
  ],
  hint: "Beräkningen bygger på yta och ger ingen skivlayout. Spill är en uppskattning. Skarvar och kapning kan kräva fler skivor.",
  calculate({ area, layers, width, length, waste, price }) {
    const net = area * layers,
      size = (width * length) / 1e6,
      demand = net * (1 + waste / 100),
      count = up(demand / size);
    return purchase(
      [
        ["Yta alla lager", m2(net)],
        ["Yta per skiva", m2(size)],
        ["Behov inkl. spill", m2(demand)],
        ["Antal skivor", fmt(count)],
        [
          "Uppskattat spill inkl. avrundning",
          m2(Math.max(0, count * size - net)),
        ],
      ],
      "Gips – " +
        fmt(count) +
        " skivor " +
        fmt(width) +
        " × " +
        fmt(length) +
        " mm",
      count * price,
    );
  },
};
