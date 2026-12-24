import type { Spec } from "../types";
import { field, price, waste, area } from "../fields";
import { packages } from "../purchase";
import { fmt, m2 } from "../../../lib/formatting";
export const insulation: Spec = {
  fields: [
    area,
    field("thickness", "Tjocklek (mm)", 95, 1, 1000),
    field("size", "Yta per paket (m²)", 4),
    { ...waste, initial: 0 },
    price("paket", 350),
  ],
  hint: "Ange paketets täckyta för vald tjocklek. Volymen gäller monterad isolering före spill.",
  calculate({ area, thickness, size, waste, price }) {
    return packages(
      [
        ["Isoleringsyta", m2(area)],
        ["Volym", fmt((area * thickness) / 1000) + " m³"],
      ],
      "Isolering " + fmt(thickness) + " mm",
      area * (1 + waste / 100),
      size,
      price,
    );
  },
};
