const format = new Intl.NumberFormat("sv-SE", { maximumFractionDigits: 4 });
export const fmt = (n: number) => format.format(n);

export const m2 = (n: number) => fmt(n) + " m²";
export const lm = (n: number) => fmt(n) + " lm";
export const money = (n: number) =>
  n.toLocaleString("sv-SE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }) + " kr";
