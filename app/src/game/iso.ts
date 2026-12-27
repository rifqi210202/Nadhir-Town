// Isometric maths for the garage. One tile is 64 by 32, the same 2:1 angle the car sprites are rendered at.
export const TILE = 32, RISE = 39;
export const iso = (x: number, y: number, z = 0) => ({ x: (x - y) * TILE, y: ((x + y) * TILE) / 2 - z * RISE });
export const points = (...p: [x: number, y: number, z?: number][]) => p.map((q) => { const s = iso(...q); return `${s.x},${s.y}`; }).join(" ");
/** A car sprite is 3.3 car units wide and a tile is 0.95 of them. The wheels stand at 61.6% of the width, measured from the top. */
export const SPRITE = { w: (3.3 / (0.95 * Math.SQRT1_2)) * TILE, ground: 0.616 };

export type Solid = { x: number; y: number; z?: number; w: number; d: number; h?: number; top?: number };
const top = (s: Solid) => (s.z ?? 0) + (s.h ?? 0);
/** Whether two parts cover each other on the screen. The outline of a box has three directions. A round part may be wider at the top. */
function meet(a: Solid, b: Solid) {
  const k = RISE / TILE, e = 1e-6, sides = (s: Solid) => { const more = (s.w * (Math.max(1, s.top ?? 1) - 1)) / 2, x0 = s.x - more, x1 = s.x + s.w + more, y0 = s.y - more, y1 = s.y + s.d + more, z0 = (s.z ?? 0) * k, z1 = top(s) * k; return [[x0 - y1, x1 - y0], [x0 - z1, x1 - z0], [y0 - z1, y1 - z0]]; };
  const q = sides(b); return sides(a).every(([lo, hi], i) => lo < q[i][1] - e && q[i][0] < hi - e);
}
function behind(a: Solid, b: Solid) {
  const e = 1e-6;   // 0.1 + 1.6 is a little more than 1.7
  if (a.h && b.h) { if (!meet(a, b)) return false; if (top(a) <= (b.z ?? 0) + e) return true; if (top(b) <= (a.z ?? 0) + e) return false; }
  const left = a.x + a.w <= b.x + e, right = b.x + b.w <= a.x + e, back = a.y + a.d <= b.y + e, front = b.y + b.d <= a.y + e;
  return (left && !front) || (back && !right);
}
/** Painter's order: whatever stands behind comes first. Overlapping things, while dragging, fall back to distance. */
export function depthSort<S extends Solid>(list: S[]) {
  const rest = [...list].sort((a, b) => a.x + a.w / 2 + a.y + a.d / 2 - (b.x + b.w / 2 + b.y + b.d / 2)), out: S[] = [];
  while (rest.length) { const i = rest.findIndex((c) => !rest.some((r) => r !== c && behind(r, c))); out.push(...rest.splice(Math.max(0, i), 1)); }
  return out;
}
