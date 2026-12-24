import type { CutData } from "./types";
export const initialCut: CutData = {
  pieces: [
    { length: "2100", count: "3" },
    { length: "1200", count: "4" },
    { length: "600", count: "2" },
  ],
  stock: [
    { length: "3600", price: "90", unit: "board", count: "" },
    { length: "4800", price: "120", unit: "board", count: "" },
  ],
  remnants: [],
  kerf: "3",
  minRest: "300",
  goal: "waste",
};
