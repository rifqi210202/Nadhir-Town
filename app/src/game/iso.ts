// Isometric maths for the garage. One tile is 64 by 32, the same 2:1 angle the car sprites are rendered at.
export const TILE = 32, RISE = 39;
export const iso = (x: number, y: number, z = 0) => ({ x: (x - y) * TILE, y: ((x + y) * TILE) / 2 - z * RISE });
export const points = (...p: [x: number, y: number, z?: number][]) => p.map((q) => { const s = iso(...q); return `${s.x},${s.y}`; }).join(" ");
/** A car sprite is 3.3 car units wide and a tile is 0.95 of them. The wheels stand at 61.6% of the width, measured from the top. */
export const SPRITE = { w: (3.3 / (0.95 * Math.SQRT1_2)) * TILE, ground: 0.616 };

export type Solid = { x: number; y: number; z?: number; w: number; d: number; h?: number };
const top = (s: Solid) => (s.z ?? 0) + (s.h ?? 0);
function behind(a: Solid, b: Solid) {
  if (a.h && b.h) { if (top(a) <= (b.z ?? 0)) return true; if (top(b) <= (a.z ?? 0)) return false; }
  const e = 1e-6, left = a.x + a.w <= b.x + e, right = b.x + b.w <= a.x + e, back = a.y + a.d <= b.y + e, front = b.y + b.d <= a.y + e;
  return (left && !front) || (back && !right);
}
/** Painter's order: whatever stands behind comes first. Overlapping things, while dragging, fall back to distance. */
export function depthSort<S extends Solid>(list: S[]) {
  const rest = [...list].sort((a, b) => a.x + a.w / 2 + a.y + a.d / 2 - (b.x + b.w / 2 + b.y + b.d / 2)), out: S[] = [];
  while (rest.length) { const i = rest.findIndex((c) => !rest.some((r) => r !== c && behind(r, c))); out.push(...rest.splice(Math.max(0, i), 1)); }
  return out;
}
