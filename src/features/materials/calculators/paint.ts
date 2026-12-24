import type { Spec } from "../types";
import { field, price, area } from "../fields";
import { up, purchase } from "../purchase";
import { fmt, m2 } from "../../../lib/formatting";
export const paint: Spec = {
  fields: [
    { ...area, label: "Målningsyta (m²)", initial: 20 },
    field("coats", "Strykningar", 2, 1, 20, true),
    field("coverage", "Täckförmåga (m²/l)", 8),
    field("size", "Burkstorlek (l)", 2.5),
    price("burk", 399),
  ],
  hint: "Täckförmågan gäller per strykning. Kontrollera produktens uppgifter för ditt underlag. Grundfärg räknas separat.",
  calculate({ area, coats, coverage, size, price }) {
    const liters = (area * coats) / coverage,
      count = up(liters / size);
    return purchase(
      [
        ["Yta med alla strykningar", m2(area * coats)],
        ["Färgbehov", fmt(liters) + " l"],
        ["Antal burkar", fmt(count)],
        ["Inköpt färg", fmt(count * size) + " l"],
        ["Överskott", fmt(Math.max(0, count * size - liters)) + " l"],
      ],
      "Färg – " + fmt(count) + " burkar à " + fmt(size) + " l",
      count * price,
    );
  },
};
