/** Generative motifs, part 2 (same contract as motifs.ts: numbers and palette constants only). */
import type { Family } from "./family";
import { VE, between, compress, f, ribbon, rings, walk, type Motif } from "./motifs";

/** Evaluation: a full grid of passing checks and the one cell that did not pass. */
const checks: Motif = (r, c) => {
  const cols = 7;
  const rows = 5;
  const odd = Math.floor(r() * cols * rows);
  let out = "";
  for (let i = 0; i < cols * rows; i++) {
    const x = 9 + (i % cols) * 12.5;
    const y = 10 + Math.floor(i / cols) * 11;
    if (i === odd) {
      out += `<g data-anim="blink"><rect x="${f(x - 4.5)}" y="${f(y - 4.5)}" width="9" height="9" rx="1.5" fill="${c.accent}"/>`;
      out += `<path d="M${f(x - 2)} ${f(y - 2)}L${f(x + 2)} ${f(y + 2)}M${f(x + 2)} ${f(y - 2)}L${f(x - 2)} ${f(y + 2)}" stroke="${c.bg}" stroke-width="2" ${VE}/></g>`;
      out += `<circle cx="${f(x)}" cy="${f(y)}" r="9" fill="none" stroke="${c.accent}" stroke-width="1" stroke-dasharray="2 2" ${VE}/>`;
      continue;
    }
    const o = f(0.35 + r() * 0.5);
    out += `<path d="M${f(x - 2.6)} ${f(y)}l2 2.2l3.6-4.6" fill="none" stroke="${c.ink}" stroke-opacity="${o}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" ${VE}/>`;
  }
  return out;
};

interface Seg {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

/** Reasoning: a tree of candidate thoughts, one chain followed from root to answer. */
const tree: Motif = (r, c) => {
  const segs: Seg[] = [];
  const leaves: { x: number; y: number }[] = [];
  const chosen: { x: number; y: number }[] = [];
  const grow = (x: number, y: number, a: number, len: number, depth: number, onChain: boolean): void => {
    const x2 = x + len * Math.sin(a);
    const y2 = Math.max(4, y - len * Math.cos(a));
    segs.push({ x1: x, y1: y, x2, y2 });
    if (onChain) chosen.push({ x: x2, y: y2 });
    if (depth === 0) {
      leaves.push({ x: x2, y: y2 });
      return;
    }
    const kids = depth === 3 && r() > 0.5 ? 3 : 2;
    const pick = Math.floor(r() * kids);
    for (let k = 0; k < kids; k++) {
      const spread = between(r, 0.3, 0.6);
      const turn = kids === 2 ? (k ? spread : -spread) : (k - 1) * spread;
      grow(x2, y2, a + turn + between(r, -0.08, 0.08), len * between(r, 0.66, 0.78), depth - 1, onChain && k === pick);
    }
  };
  const root = { x: between(r, 40, 60), y: 70 };
  chosen.push(root);
  grow(root.x, root.y, between(r, -0.1, 0.1), between(r, 15, 19), 4, true);
  let out = segs.map((s) => `<line x1="${f(s.x1)}" y1="${f(s.y1)}" x2="${f(s.x2)}" y2="${f(s.y2)}" stroke="${c.ink}" stroke-opacity=".45" stroke-width="1" ${VE}/>`).join("");
  out += leaves.map((l) => `<circle cx="${f(l.x)}" cy="${f(l.y)}" r="1.1" fill="${c.ink}"/>`).join("");
  const d = chosen.map((p, i) => `${i ? "L" : "M"}${f(p.x)} ${f(p.y)}`).join("");
  const tip = chosen[chosen.length - 1];
  out += `<path data-anim="walk" pathLength="100" d="${d}" fill="none" stroke="${c.accent}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ${VE}/>`;
  return `${out}<circle cx="${f(tip.x)}" cy="${f(tip.y)}" r="2.4" fill="${c.accent}"/>`;
};

/** Vision: a dot-matrix field with a lens that magnifies what it looks at. */
const lens: Motif = (r, c) => {
  const cx = between(r, 30, 70);
  const cy = between(r, 24, 42);
  const R = between(r, 20, 27);
  const step = 5;
  let field = "";
  let inner = "";
  for (let y = step / 2; y < 100; y += step) {
    for (let x = step / 2; x < 100; x += step) {
      const d = Math.hypot(x - cx, y - cy);
      if (d >= R) {
        field += `<circle cx="${f(x)}" cy="${f(y)}" r=".55" fill="${c.soft}"/>`;
        continue;
      }
      const k = 1 - d / R;
      const px = cx + (x - cx) * (0.75 + 0.25 * (d / R));
      const py = cy + (y - cy) * (0.75 + 0.25 * (d / R));
      inner += `<circle cx="${f(px)}" cy="${f(py)}" r="${f(0.6 + 1.5 * k)}" fill="${k > 0.72 ? c.accent : c.ink}"/>`;
    }
  }
  const ring = `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(R)}" fill="none" stroke="${c.accent}" stroke-width="1.5" ${VE}/><circle cx="${f(cx)}" cy="${f(cy)}" r="${f(R + 3)}" fill="none" stroke="${c.ink}" stroke-opacity=".4" stroke-width="1" ${VE}/>`;
  return `${field}<g data-anim="focus">${inner}${ring}</g>`;
};

/** Everything else: a typographic weave, warp over weft, one thread running neon. */
const weave: Motif = (r, c) => {
  const rowsY = Array.from({ length: 7 }, (_, i) => 6 + i * 8.5);
  const colsX = Array.from({ length: 9 }, (_, i) => 4 + i * 11.5 + between(r, -1, 1));
  const lit = Math.floor(r() * rowsY.length);
  const shift = Math.floor(r() * 2);
  let out = colsX.map((x) => `<rect x="${f(x)}" y="2" width="5" height="66" fill="${c.soft}" fill-opacity=".55"/>`).join("");
  rowsY.forEach((y, i) => {
    const fill = i === lit ? c.accent : c.ink;
    out += `<rect ${i === lit ? 'data-anim="streak"' : ""} x="0" y="${f(y)}" width="100" height="4.4" fill="${fill}" fill-opacity="${i === lit ? 1 : 0.45}"/>`;
    colsX.forEach((x, j) => {
      if ((i + j + shift) % 2 === 0) out += `<rect x="${f(x)}" y="${f(y - 0.6)}" width="5" height="5.6" fill="${c.bg}"/><rect x="${f(x)}" y="${f(y - 0.6)}" width="5" height="5.6" fill="${c.soft}" fill-opacity=".55"/>`;
    });
  });
  return out;
};

export const MOTIFS: Record<Family, Motif> = {
  agents: walk,
  retrieval: rings,
  memory: ribbon,
  inference: compress,
  evaluation: checks,
  reasoning: tree,
  vision: lens,
  other: weave,
};
