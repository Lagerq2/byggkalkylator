export interface Need {
  material: string;
  quantity: number;
  unit: "m" | "m²" | "st" | "l";
  specification?: string;
}
export interface Product {
  sku: string;
  name: string;
  affiliateUrl: string;
  priceOre: number;
  packageSize: Need;
}
export interface Supplier {
  name: string;
  match(need: Need): Promise<Product[]>;
}
export const suppliers: Supplier[] = [];
