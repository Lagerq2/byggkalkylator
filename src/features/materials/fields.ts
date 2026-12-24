import type { Field } from "./types";
export const field = (
  key: string,
  label: string,
  initial: number,
  min = 0.01,
  max = 10000,
  integer = false,
): Field => ({ key, label, initial, min, max, integer });
export const price = (unit: string, initial: number) =>
  field("price", "Pris (kr/" + unit + ")", initial, 0, 1000000);
export const waste = field("waste", "Spill (%)", 10, 0, 100);
export const area = field("area", "Yta (m²)", 30, 0.01, 100000);
export const length = field("length", "Längd (m)", 4, 0.01, 100);
export const width = field("width", "Bredd (m)", 3, 0.01, 100);
