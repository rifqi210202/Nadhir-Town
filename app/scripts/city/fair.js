// The hall of the motor show: a wide arched roof without a pillar inside, a glass front, banners and a square with cars in front.
// The map shows it on its block, and the test drive of the show goes round the same building.
import { mix } from "./kit.js";
import * as T from "./things.js";

const { car, person, tree, flowers, bays, pavers } = T, W = "#fbfdff", GLASS = "#a9def5", LINES = ["#e8352b", "#ffb31f", "#28a6e0", "#58c04a", "#9a6be0"];
/** Around the middle of its block, the front to +y. @param {import("./kit.js").Bag} b @param {boolean} [lively] with visitors and parked cars */
export function fairHall(b, lively = true, r = Math.random) {
  const x0 = -2.3, x1 = 2.3, y0 = -2.35, y1 = 0.75, H = 1.05, R = 2.42, TOP = 1.5, n = 20, at = (i, k = 1, up = 0) => { const a = Math.PI * (1 - i / n); return [Math.cos(a) * R * k, H + Math.sin(a) * TOP * k + up]; };
  // The walls: white with a blue foot, glass along the side.
  b.box(x0, y0, 0, x1 - x0, y1 - y0 - 0.25, H, W, 0.03); b.box(x0 - 0.02, y0 - 0.02, 0, x1 - x0 + 0.04, y1 - y0 - 0.25, 0.14, "#1f63c4", 0.01);
  for (let i = 0; i < 7; i++) { const y = y0 + 0.16 + i * 0.4; b.box(x1 - 0.01, y, 0.24, 0.03, 0.32, 0.62, GLASS, 0.005); b.box(x1 - 0.005, y + 0.145, 0.24, 0.035, 0.025, 0.62, W, 0); b.box(x1 + 0.02, y - 0.055, 0, 0.09, 0.05, H + 0.02, W, 0.01); }
  // The roof: one arch from wall to wall in ribs, with skylights along the top and a colored rib now and then.
  const steps = 12, d = (y1 - y0 + 0.1) / steps;
  for (let j = 0; j < steps; j++) for (let i = 0; i < n; i++) { const ya = y0 - 0.1 + j * d, yb = ya + d, [xa, za] = at(i), [xb, zb] = at(i + 1), m = Math.PI * (1 - (i + 0.5) / n), nz = Math.sin(m) / TOP, nx = Math.cos(m) / R, l = Math.hypot(nx, nz), light = (i === 7 || i === 12) && j % 2 === 1, c = light ? "#7cc9ee" : j % 2 ? "#f3f7fa" : "#dfe8ef", k = i > 9 ? 1 : 0.95; b.quad([xa, ya, za], [xb, ya, zb], [xb, yb, zb], [xa, yb, za], [nx / l, 0, nz / l], c, [k, k, k, k]); }
  for (const [j, y] of [y0 - 0.1, y0 + 0.92, y0 + 1.95, y1 - 0.03].entries()) for (let i = 0; i < n; i++) { const [xa, za] = at(i, 1.012), [xb, zb] = at(i + 1, 1.012), m = Math.PI * (1 - (i + 0.5) / n), nx = Math.cos(m), nz = Math.sin(m), c = LINES[(j * 2) % 5]; b.quad([xa, y, za], [xb, y, zb], [xb, y + 0.12, zb], [xa, y + 0.12, za], [nx, 0, nz], c); const [xc, zc] = at(i, 0.965), [xd, zd] = at(i + 1, 0.965); b.quad([xa, y + 0.12, za], [xb, y + 0.12, zb], [xd, y + 0.12, zd], [xc, y + 0.12, zc], [0, 1, 0], mix(c, "#000000", 0.08)); }
  // The front is all glass under the arch, with white posts that follow it.
  const F = y1 - 0.12, high = (x) => H + Math.sqrt(Math.max(0, 1 - (x / (R * 0.96)) ** 2)) * TOP * 0.96, cols = 11;
  for (let i = 0; i < cols; i++) { const a = x0 + (i * (x1 - x0)) / cols, e = x0 + ((i + 1) * (x1 - x0)) / cols, lit = i % 3 === 1; b.quad([a, F, 0.1], [e, F, 0.1], [e, F, high(e)], [a, F, high(a)], [0, 1, 0], GLASS, [0.8, 0.8, lit ? 1.12 : 1.02, lit ? 1.12 : 1.02]); }
  for (let i = 0; i <= cols; i++) { const x = x0 + (i * (x1 - x0)) / cols; b.box(x - 0.022, F, 0, 0.044, 0.05, Math.max(0.2, high(x) - 0.01), W, 0.005); } for (const z of [0.62, 1.08, 1.6, 2.1]) { const half = z <= H ? x1 : R * 0.96 * Math.sqrt(Math.max(0, 1 - ((z - H) / (TOP * 0.96)) ** 2)); b.box(-half, F + 0.005, z, half * 2, 0.04, 0.035, W, 0.004); }
  // The way in: a canopy, open doors and a red carpet to the square.
  b.box(-0.75, y1 - 0.1, 0.72, 1.5, 0.7, 0.1, "#e8352b", 0.03); b.box(-0.77, y1 + 0.56, 0.75, 1.54, 0.05, 0.05, "#ffd23f", 0.01); for (const x of [-0.68, 0.6]) b.box(x, y1 + 0.48, 0, 0.08, 0.08, 0.72, W, 0.01); b.box(-0.5, F + 0.02, 0.02, 1, 0.05, 0.62, "#14324f", 0.01); for (const x of [-0.5, 0.02]) b.box(x, F + 0.06, 0.04, 0.46, 0.02, 0.56, "#7cc9ee", 0.005); b.box(-0.36, y1 - 0.08, 0.02, 0.72, 1.66, 0.02, "#d3121d", 0.005);
  // A star above the door and long banners on the glass, without a word on them.
  const star = (x, y, z, k, c) => { for (let i = 0; i < 5; i++) { const p = (j, q) => [x + Math.sin((j * Math.PI) / 5) * q, y, z + Math.cos((j * Math.PI) / 5) * q], m = [x, y + 0.02, z]; b.tri(m, p(i * 2 - 1, k * 0.42), p(i * 2, k), [0, 1, 0], null, null, c); b.tri(m, p(i * 2, k), p(i * 2 + 1, k * 0.42), [0, 1, 0], null, null, c); } };
  b.box(-0.62, F + 0.05, 1.18, 1.24, 0.05, 0.92, "#1f63c4", 0.03); b.box(-0.56, F + 0.1, 1.24, 1.12, 0.012, 0.8, "#2f7de0", 0.01); star(0, F + 0.12, 1.64, 0.34, "#ffd23f");
  for (const [i, x] of [-1.98, -1.42, -0.98, 0.76, 1.2, 1.76].entries()) { const top = Math.min(high(x), high(x + 0.24)) - 0.12, c = LINES[i % 5]; b.box(x, F + 0.055, 0.5, 0.24, 0.02, top - 0.5, c, 0.004); b.box(x + 0.03, F + 0.076, top - 0.36, 0.18, 0.006, 0.2, "#ffffff", 0); b.box(x + 0.03, F + 0.076, 0.6, 0.18, 0.006, 0.06, mix(c, "#ffffff", 0.6), 0); }
  // The square: masts with flags, a car on a round stage, a ticket booth and parked cars.
  for (const [i, x] of [-2.3, -1.6].entries()) { const y = 2.28; b.can(x, y, 0, 0.022, 1.55, "#8a97a3", 0.7, 8); b.quad([x + 0.02, y, 0.8], [x + 0.32, y, 0.8], [x + 0.32, y, 1.5], [x + 0.02, y, 1.5], [0, 1, 0], LINES[i]); b.quad([x + 0.02, y + 0.004, 1.2], [x + 0.32, y + 0.004, 1.2], [x + 0.32, y + 0.004, 1.32], [x + 0.02, y + 0.004, 1.32], [0, 1, 0], "#ffffff"); }
  b.can(1.55, 1.52, 0, 0.66, 0.1, W, 0.96, 32); b.can(1.55, 1.52, 0.1, 0.56, 0.015, "#ffd23f", 1, 32); if (lively) car(b, 1.55, 1.52, 0.35, "#e8352b", "car");
  b.box(-0.98, 1.72, 0, 0.36, 0.34, 0.42, "#ffb31f", 0.03); b.box(-0.94, 2.062, 0.18, 0.28, 0.012, 0.18, "#14324f", 0); b.box(-1.03, 1.67, 0.42, 0.46, 0.44, 0.06, "#e8352b", 0.02);
  if (lively) { bays(b, -2.36, 0.98, 1, 1.15, 0.66, 0.072); for (const [i, c] of ["#28a6e0", "#58c04a"].entries()) car(b, -1.72, 1.12 + i * 0.52, 0, c, i ? "suv" : "car"); for (const [i, [x, y]] of [[-0.18, 1.5], [0.14, 1.95], [0.55, 1.25], [-0.55, 1.35], [0.62, 2.2], [0.86, 1.95], [-0.7, 2.28]].entries()) person(b, x, y, i + 2); }
  for (const x of [0.5, -0.62]) { b.box(x, y1 + 0.02, 0, 0.14, 0.4, 0.1, W, 0.02); flowers(b, x + 0.02, y1 + 0.05, 0.1, 0.34, ["#ff6f91", "#ffd23f"], r); }
}
/** The whole block on the map. */
export function fairBlock(b, r) { pavers(b, -2.42, -2.42, 4.84, 4.84, "#eef2f6", 0.02, 0.5); fairHall(b, true, r); tree(b, 2.25, 0.98, 0.42, r); }
