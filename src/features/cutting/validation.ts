import type { CutData, Material } from "./types";
export const maxRows = 30;
const maxPieces = 500;
const field = (x: unknown): x is string =>
  typeof x === "string" && x.length <= 16;
const record = (x: unknown): x is Record<string, unknown> =>
  typeof x === "object" && x !== null && !Array.isArray(x);
const rows = (x: unknown, key: string) =>
  Array.isArray(x) &&
  x.length <= maxRows &&
  x.every(
    (row) =>
      record(row) &&
      Object.keys(row).length === (key === "price" ? 4 : 2) &&
      field(row.length) &&
      field(row[key]),
  );

export function shape(x: unknown): x is CutData {
  return (
    record(x) &&
    Object.keys(x).length === 6 &&
    field(x.kerf) &&
    field(x.minRest) &&
    (x.goal === "boards" || x.goal === "cost" || x.goal === "waste") &&
    rows(x.pieces, "count") &&
    rows(x.stock, "price") &&
    Array.isArray(x.stock) &&
    x.stock.every(
      (r) => field(r.count) && (r.unit === "board" || r.unit === "meter"),
    ) &&
    rows(x.remnants, "count")
  );
}

function decimal(raw: string, scale: number) {
  if (!/^\d+([.,]\d{1,2})?$/.test(raw.trim())) return NaN;
  const n = Number(raw.replace(",", ".")) * scale;
  return Math.abs(n - Math.round(n)) < 1e-7 ? Math.round(n) : NaN;
}

function lengthOf(raw: string) {
  const n = decimal(raw, 10);
  return n >= 1 && n <= 1_000_000 ? n : NaN;
}

function countOf(raw: string) {
  const n = decimal(raw, 1);
  return n >= 1 && n <= 99999 ? n : NaN;
}

export function parse(x: CutData) {
  const kerf = decimal(x.kerf, 10);
  const minRest = decimal(x.minRest, 10);
  if (!(kerf >= 0 && kerf <= 1000))
    return "Ange sågspår mellan 0 och 100 mm med högst en decimal.";
  if (!(minRest >= 0 && minRest <= 1000000))
    return "Ange minsta rest mellan 0 och 100 000 mm med högst en decimal.";
  const parts: number[] = [];
  if (!x.pieces.length) return "Lägg till minst en kaplängd.";
  for (const [i, row] of x.pieces.entries()) {
    const n = countOf(row.count),
      p = lengthOf(row.length);
    if (!p || !n)
      return `Kapbit ${i + 1} behöver giltig längd och positivt heltal som antal.`;
    if (parts.length + n > maxPieces)
      return `Dela upp beställningen i högst ${maxPieces} bitar åt gången.`;
    for (let j = 0; j < n; j++) parts.push(p);
  }
  const materials: Material[] = [];
  let priced = true;
  for (const [i, row] of x.remnants.entries()) {
    const length = lengthOf(row.length),
      available = countOf(row.count);
    if (!length || !available)
      return `Kontrollera längd och antal för restbit ${i + 1}.`;
    materials.push({ length, available, reused: true, price: 0 });
  }
  for (const [i, row] of x.stock.entries()) {
    const length = lengthOf(row.length),
      available = row.count === "" ? Infinity : countOf(row.count);
    if (!length || !available)
      return `Kontrollera längd och lager för bräda ${i + 1}. Ta bort raden vid tomt lager.`;
    if (row.price === "") priced = false;
    const rate = row.price === "" ? Infinity : decimal(row.price, 100);
    if (row.price !== "" && !(rate >= 0 && rate <= 100000000))
      return `Kontrollera pris för bräda ${i + 1} (0–1 000 000 kr, högst två decimaler).`;
    const price =
      row.unit === "meter" ? Math.round((rate * length) / 10000) : rate;
    materials.push({ length, available, reused: false, price });
  }
  if (!materials.length) return "Lägg till en inköpslängd eller restbit.";
  if (!priced && x.goal === "cost")
    return "Ange pris för alla inköpslängder för att minimera kostnaden.";
  return {
    parts: parts.sort((a, b) => b - a),
    materials,
    kerf,
    minRest,
  };
}

export function isCutData(x: unknown): x is CutData {
  return shape(x) && typeof parse(x) !== "string";
}
