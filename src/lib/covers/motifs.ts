/**
 * Generative motifs, part 1. Each returns inner SVG markup for a 0 0 100 100 viewBox, built only from
 * numbers and palette constants (never paper text), so the string is safe to inject and stable per seed.
 * Motifs keep their weight in the top ~65% so the type block below stays readable.
 */
import type { CoverColors, Rand } from "./palette";

export type Motif = (r: Rand, c: CoverColors) => string;

/** One decimal is plenty at any render size and keeps the string short and deterministic. */
export const f = (v: number): string => String(Math.round(v * 10) / 10);
export const VE = 'vector-effect="non-scaling-stroke"';
export const between = (r: Rand, lo: number, hi: number): number => lo + r() * (hi - lo);
export const delay = (ms: number): string => `style="animation-delay:${Math.round(ms)}ms"`;

/** Retrieval: rings narrow onto one point; the three nearest documents are the ones retrieved. */
export const rings: Motif = (r, c) => {
  const px = between(r, 54, 78);
  const py = between(r, 22, 40);
  const ang = between(r, 0.6, 2.5);
  const dx = Math.cos(ang);
  const dy = Math.abs(Math.sin(ang));
  const n = 7 + Math.floor(r() * 4);
  let out = "";
  for (let i = 0; i < n; i++) {
    const rad = 3 + 80 * (1 - i / n) ** 1.6;
    const cx = px + dx * rad * 0.5;
    const cy = py + dy * rad * 0.5;
    const dash = i % 3 === 1 ? ' stroke-dasharray="2 3"' : "";
    out += `<circle data-anim="ring" ${delay(i * 70)} cx="${f(cx)}" cy="${f(cy)}" r="${f(rad)}" fill="none" stroke="${c.ink}" stroke-opacity="${f(0.25 + 0.6 * (i / n))}" stroke-width="1" ${VE}${dash}/>`;
  }
  const docs = Array.from({ length: 18 }, () => ({ x: between(r, 6, 94), y: between(r, 6, 66) }));
  const near = [...docs].sort((a, b) => Math.hypot(a.x - px, a.y - py) - Math.hypot(b.x - px, b.y - py)).slice(0, 3);
  for (const d of docs) {
    const hit = near.includes(d);
    if (hit) out += `<line x1="${f(d.x)}" y1="${f(d.y)}" x2="${f(px)}" y2="${f(py)}" stroke="${c.accent}" stroke-width="1" ${VE}/>`;
    out += `<rect x="${f(d.x - 1.2)}" y="${f(d.y - 1.6)}" width="2.4" height="3.2" fill="${hit ? c.accent : c.soft}"/>`;
  }
  return `${out}<circle cx="${f(px)}" cy="${f(py)}" r="2" fill="${c.accent}"/>`;
};

/** Long context: a ribbon of tokens running past the edges, with one attention window lit. */
export const ribbon: Motif = (r, c) => {
  const y0 = between(r, 30, 42);
  const amp = between(r, 3, 8);
  const ph = between(r, 0, 6.28);
  const freq = between(r, 1.2, 2.4);
  const yAt = (x: number): number => y0 + amp * Math.sin(ph + (x / 100) * freq * 6.283);
  let out = "";
  for (const off of [-4, 0, 4]) {
    let d = "";
    for (let x = -4; x <= 104; x += 4) d += `${x === -4 ? "M" : "L"}${f(x)} ${f(yAt(x) + off)}`;
    out += `<path d="${d}" fill="none" stroke="${off === 0 ? c.ink : c.soft}" stroke-width="1" ${VE}/>`;
  }
  for (let x = 1; x < 100; x += 2.2) {
    const h = 1.5 + r() * 3.5;
    out += `<line x1="${f(x)}" y1="${f(yAt(x) - h)}" x2="${f(x)}" y2="${f(yAt(x) + h)}" stroke="${c.ink}" stroke-opacity=".55" stroke-width="1" ${VE}/>`;
  }
  const wx = between(r, 12, 62);
  const ww = between(r, 16, 26);
  const top = y0 - amp - 9;
  const ht = 2 * amp + 18;
  out += `<g data-anim="slide"><rect x="${f(wx)}" y="${f(top)}" width="${f(ww)}" height="${f(ht)}" fill="${c.accent}" fill-opacity=".14" stroke="${c.accent}" stroke-width="1.5" ${VE}/>`;
  out += `<line x1="${f(wx + ww / 2)}" y1="${f(top - 6)}" x2="${f(wx + ww / 2)}" y2="${f(top)}" stroke="${c.accent}" stroke-width="1" ${VE}/></g>`;
  const axis = y0 + amp + 16;
  out += `<line x1="0" y1="${f(axis)}" x2="100" y2="${f(axis)}" stroke="${c.soft}" stroke-width="1" ${VE}/>`;
  for (let x = 5; x < 100; x += 10) out += `<line x1="${x}" y1="${f(axis)}" x2="${x}" y2="${f(axis + 2)}" stroke="${c.soft}" stroke-width="1" ${VE}/>`;
  return out;
};

/** Agents: a small world of nodes, and the path the agent is walking through it. */
export const walk: Motif = (r, c) => {
  const nodes = Array.from({ length: 11 }, () => ({ x: between(r, 8, 92), y: between(r, 8, 62) }));
  const dist = (a: { x: number; y: number }, b: { x: number; y: number }): number => Math.hypot(a.x - b.x, a.y - b.y);
  const edges = new Set<string>();
  nodes.forEach((a, i) => {
    const nearest = nodes.map((b, j) => ({ j, d: dist(a, b) })).filter((e) => e.j !== i).sort((p, q) => p.d - q.d).slice(0, 2);
    for (const { j } of nearest) edges.add(i < j ? `${i}-${j}` : `${j}-${i}`);
  });
  let out = "";
  for (const e of edges) {
    const [a, b] = e.split("-").map(Number);
    out += `<line x1="${f(nodes[a].x)}" y1="${f(nodes[a].y)}" x2="${f(nodes[b].x)}" y2="${f(nodes[b].y)}" stroke="${c.ink}" stroke-opacity=".4" stroke-width="1" ${VE}/>`;
  }
  let at = nodes.reduce((best, n, i) => (n.x < nodes[best].x ? i : best), 0);
  const path = [at];
  for (let step = 0; step < 4; step++) {
    const next = nodes.map((n, j) => ({ j, d: dist(nodes[at], n) - (n.x - nodes[at].x) * 0.6 })).filter((e) => !path.includes(e.j)).sort((p, q) => p.d - q.d)[0];
    if (!next) break;
    path.push(next.j);
    at = next.j;
  }
  const d = path.map((i, k) => `${k ? "L" : "M"}${f(nodes[i].x)} ${f(nodes[i].y)}`).join("");
  out += `<path data-anim="walk" pathLength="100" d="${d}" fill="none" stroke="${c.accent}" stroke-width="2" stroke-linejoin="round" ${VE}/>`;
  nodes.forEach((n, i) => {
    const onPath = path.includes(i);
    out += `<circle cx="${f(n.x)}" cy="${f(n.y)}" r="${onPath ? 1.8 : 1.4}" fill="${onPath ? c.accent : c.bg}" stroke="${onPath ? c.accent : c.ink}" stroke-width="1" ${VE}/>`;
  });
  const end = nodes[path[path.length - 1]];
  return `${out}<circle cx="${f(end.x)}" cy="${f(end.y)}" r="4.5" fill="none" stroke="${c.accent}" stroke-width="1" ${VE}/>`;
};

/** Efficiency: rows of blocks compressing into slivers as they run right, like a model squeezed for speed. */
export const compress: Motif = (r, c) => {
  const rows = 11;
  const lit = Math.floor(r() * rows);
  let out = "";
  for (let i = 0; i < rows; i++) {
    const y = 8 + i * 5;
    let x = between(r, 2, 8);
    let w = between(r, 12, 22);
    const ratio = between(r, 0.6, 0.74);
    let row = "";
    while (x < 100 && w > 0.3) {
      row += `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="2.4" fill="${i === lit ? c.accent : c.ink}" fill-opacity="${i === lit ? 1 : f(0.3 + (x / 100) * 0.5)}"/>`;
      x += w + 1.2;
      w *= ratio;
    }
    out += `<g data-anim="streak" ${delay(i * 60)}>${row}</g>`;
  }
  return out;
};
