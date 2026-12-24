import type { Spec } from "../types";
import { field, price, waste, length, width } from "../fields";
import { type Rows, packages } from "../purchase";
import { m2 } from "../../../lib/formatting";
export const flooring: Spec = {
  fields: [field("size", "Paketstorlek (m²)", 2.1), price("paket", 495)],
  group: { name: "rum", fields: [length, width, waste] },
  hint: "Använd samma golv i alla rum. Spill räknas per rum innan summan avrundas till hela paket. Kostnad per m² avser faktisk golvyta.",
  calculate({ size, price }, _, rooms) {
    let net = 0,
      demand = 0;
    const rows: Rows = [];
    rooms.forEach(({ length, width, waste }, i) => {
      const a = length * width;
      net += a;
      demand += a * (1 + waste / 100);
      rows.push(["Rum " + (i + 1) + " inkl. spill", m2(a * (1 + waste / 100))]);
    });
    rows.push(["Golvyta", m2(net)], ["Spillpåslag", m2(demand - net)]);
    return packages(rows, "Golv", demand, size, price, net);
  },
};
