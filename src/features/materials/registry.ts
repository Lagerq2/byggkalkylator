import type { CalculatorSlug } from "../../config/calculators";
import type { Spec } from "./types";
import { flooring } from "./calculators/flooring";
import { insulation } from "./calculators/insulation";
import { paint } from "./calculators/paint";
import { drywall } from "./calculators/drywall";
import { paneling } from "./calculators/paneling";
import { decking } from "./calculators/decking";
export const materials: Record<string, Spec> = {
  golv: flooring,
  isolering: insulation,
  farg: paint,
  gips: drywall,
  panel: paneling,
  trall: decking,
} satisfies Record<Exclude<CalculatorSlug, "kapoptimering">, Spec>;
