import type { Board, CutData, Material } from "./types";
import { shape, parse } from "./validation";
import { mm } from "./formatting";
function remaining(space: number, part: number, kerf: number) {
  return space === part ? 0 : space - part - kerf;
}

function add(board: Board, part: number, kerf: number) {
  if (board.rest !== part) board.cuts++;
  board.rest = remaining(board.rest, part, kerf);
  board.parts.push(part);
}

function empty(material: Material): Board {
  return { material, rest: material.length, cuts: 0, parts: [] };
}

function score(boards: Board[], goal: CutData["goal"]) {
  let length = 0,
    purchase = 0,
    price = 0;
  for (const { material: m } of boards) {
    length += m.length;
    if (!m.reused) purchase++;
    price += m.price;
  }
  if (goal === "boards") return [purchase, length, price, boards.length];
  return goal === "cost"
    ? [price, length, purchase, boards.length]
    : [length, purchase, price, boards.length];
}

function better(a: number[], b: number[]) {
  const i = a.findIndex((v, index) => v !== b[index]);
  return i >= 0 && a[i] < b[i];
}

// Try several greedy packings. A short board may be a better fit even
// when a longer one accommodates more pieces.
function search(
  parts: number[],
  materials: Material[],
  kerf: number,
  goal: CutData["goal"],
) {
  let best: Board[] | undefined;
  for (const strategy of ["ratio", "long", "short", "reuse"]) {
    const left = materials.map((m) => m.available);
    let pending = parts;
    const plan: Board[] = [];
    while (pending.length) {
      let choice:
        | { board: Board; index: number; next: number[]; rank: number[] }
        | undefined;
      for (const [index, m] of materials.entries()) {
        if (!left[index] || remaining(m.length, pending[0], kerf) < 0) continue;
        const board = empty(m);
        const next: number[] = [];
        let used = 0;
        for (const p of pending) {
          if (remaining(board.rest, p, kerf) < 0) next.push(p);
          else {
            add(board, p, kerf);
            used += p;
          }
        }
        const ratio =
          (goal === "cost"
            ? m.price
            : goal === "boards"
              ? Number(!m.reused)
              : m.length) / used;
        const first =
          strategy === "long"
            ? -used
            : strategy === "short"
              ? m.length
              : strategy === "reuse"
                ? Number(!m.reused)
                : ratio;
        const rank = [
          first,
          ratio,
          m.length / used,
          Number(!m.reused),
          m.price,
          -used,
        ];
        if (!choice || better(rank, choice.rank))
          choice = { board, index, next, rank };
      }
      if (!choice) break;
      left[choice.index]--;
      plan.push(choice.board);
      pending = choice.next;
    }
    if (
      !pending.length &&
      (!best || better(score(plan, goal), score(best, goal)))
    )
      best = plan;
  }

  // Bounded branch and bound for small orders. Equivalent open spaces
  // only need to be tried once per level.
  let budget = 40000;
  const open: Board[] = [];
  const left = materials.map((m) => m.available);
  function visit(i: number) {
    if (--budget < 0 || (best && !better(score(open, goal), score(best, goal))))
      return;
    if (i === parts.length) {
      best = open.map((b) => ({ ...b, parts: [...b.parts] }));
      return;
    }
    const p = parts[i];
    const seen = new Set<number>();
    for (const b of open) {
      const { rest, cuts } = b;
      if (seen.has(rest) || remaining(rest, p, kerf) < 0) continue;
      seen.add(rest);
      add(b, p, kerf);
      visit(i + 1);
      b.parts.pop();
      b.rest = rest;
      b.cuts = cuts;
    }
    for (const [index, m] of materials.entries()) {
      if (budget <= 0 || !left[index] || remaining(m.length, p, kerf) < 0)
        continue;
      const b = empty(m);
      add(b, p, kerf);
      open.push(b);
      left[index]--;
      visit(i + 1);
      left[index]++;
      open.pop();
    }
  }
  if (parts.length <= 14) visit(0);
  return { boards: best, exact: parts.length <= 14 && budget > 0 };
}

export function optimize(x: CutData) {
  if (!shape(x)) return "Kontrollera fälten och antalet rader.";
  const input = parse(x);
  if (typeof input === "string") return input;
  const { parts, materials, kerf, minRest } = input;
  const impossible = parts.find(
    (p) => !materials.some((m) => remaining(m.length, p, kerf) >= 0),
  );
  if (impossible)
    return `Ingen bräda räcker till ${mm(impossible)} mm med angivet sågspår.`;
  const { boards, exact } = search(parts, materials, kerf, x.goal);
  if (!boards)
    return "Ingen kapplan hittades. Kontrollera lager och längder eller dela upp beställningen.";
  let total = 0,
    cuts = 0,
    cost = 0,
    usable = 0,
    purchased = 0;
  const shopping = new Map<number, number>();
  for (const { material: m, rest, cuts: n } of boards) {
    total += m.length;
    cuts += n;
    cost += m.price;
    if (rest >= minRest) usable += rest;
    if (!m.reused) {
      purchased++;
      shopping.set(m.length, (shopping.get(m.length) ?? 0) + 1);
    }
  }
  const used = parts.reduce((sum, n) => sum + n, 0);
  const list =
    [...shopping]
      .sort(([a], [b]) => a - b)
      .map(([length, n]) => `${n} st × ${mm(length)} mm`)
      .join("\n") || "Inga nya brädor behövs.";
  return {
    boards,
    exact,
    kerf,
    minRest,
    total,
    used,
    cuts,
    usable,
    purchased,
    waste: total - used,
    utilization: (100 * used) / total,
    cost: Number.isFinite(cost) ? cost : null,
    list,
  };
}
