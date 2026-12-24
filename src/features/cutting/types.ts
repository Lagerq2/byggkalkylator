export type Piece = { length: string; count: string };
export type Stock = {
  length: string;
  price: string;
  unit: "board" | "meter";
  count: string;
};
export type CutData = {
  pieces: Piece[];
  stock: Stock[];
  remnants: Piece[];
  kerf: string;
  minRest: string;
  goal: "waste" | "cost" | "boards";
};

// Use tenths of a millimetre and öre throughout the search.
export type Material = {
  length: number;
  price: number;
  available: number;
  reused: boolean;
};
export type Board = {
  material: Material;
  parts: number[];
  rest: number;
  cuts: number;
};
