export type Data = Record<string, string>;
export type Field = {
  key: string;
  label: string;
  initial: number | string;
  lengths?: boolean;
  min?: number;
  max?: number;
  integer?: boolean;
};
export type Calculation = {
  layout?: {
    width: number;
    length: number;
    pitch: number;
    board: number;
    count: number;
    cuts: number[];
  };
  rows: [string, string][];
  list: string;
};
export type Spec = {
  group?: { name: string; fields: Field[] };
  fields: Field[];
  hint: string;
  calculate: (
    values: Record<string, number>,
    lengths: number[],
    groups: Record<string, number>[],
  ) => Calculation | string;
};
