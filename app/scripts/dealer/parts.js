// The ground of a dealer in 3D, without a camera: the building of the brand as it stands on the map, a service bay and a test drive gate that are part of it, and the ring road around them.
// x runs to the right, y to the viewer and z up, in metres. live.js draws it with the graphics card, soft.js without one.
import { Bag, mix, random } from "../city/kit.js";
import * as T from "../city/things.js";
import { dealers, ferrari } from "../city/district.js";
import { fairHall } from "../city/fair.js";

const { DARK, STEEL, tree, pine, hedge, flowers, cooler, panels, curtain } = T, W = "#f7fafc", FLOOR = "#d3dbe2", TAR = "#59646f";
/** Where things are. For the motor show the hall stands here instead, without a bay. The building is five times as large as on the map. */
export const SITE = { building: [-3, -5.4], k: 5, bay: { x0: 5.2, x1: 20.5, y0: -14.5, y1: 4 }, lift: [9.6, -0.6], gate: [-15, 6.5], waits: [-15, 8.8], signs: { bay: [12.9, -4.85, 5.3, 7.2, 1.15], gate: [-15, 9.42, 4.45, 5.6, 1] } };
const hash = (t) => [...t].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);
/** The kind of roof over the bay, so that it goes with the building: flat, round, a gable, or teeth like a factory. */
const roofs = { ferrari: 0, neta: 1, denza: 1, mg: 1, kia: 1, lexus: 1, "mercedes-benz": 1, bmw: 1, audi: 1, mazda: 1, volvo: 2, jaecoo: 2, suzuki: 2, aletra: 2, changan: 2, baic: 2, citroen: 2, maxus: 3, icaur: 3, wuling: 3, chery: 3, geely: 3 };
export const roofOf = (id) => roofs[id] ?? hash(id) % 4;
const walls = { zeekr: "#3a4753", polytron: "#3a4753", aletra: "#f3e3c3", changan: "#fff1d0", baic: "#d8c19a", citroen: "#fff1d0", volvo: "#c8402f", jaecoo: "#c78d4f", seres: "#e3e8ec" };

function bay(b, id, c, electric) {
  const { x0, x1, y0 } = SITE.bay, back = y0 + 1.5, edge = -5.5, w = x1 - x0, wall = walls[id] ?? W, kind = roofOf(id), H = 4.7, pale = mix(c, "#ffffff", 0.55);
  // The floor with its yellow lines, and a red cross-hatch where the lift moves.
  b.box(x0 - 1, y0, 0, w + 1.4, 18.6, 0.1, "#b7c2cc", 0.03); for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) b.flat(x0 + i * 2.5 + 0.06, back + 0.5 + j * 2.72, 2.4, 2.62, (i + j) % 2 ? FLOOR : "#c6d0d9", 0.104);
  const [lx, ly] = SITE.lift; for (const s of [-1, 1]) b.flat(lx + s * 2.65 - 0.07, ly - 3, 0.14, 6, "#ffc82e", 0.112); for (const s of [-1, 1]) b.flat(lx - 2.72, ly + s * 3 - 0.07, 5.44, 0.14, "#ffc82e", 0.112);
  // Walls. The right one is low and of glass, so you look in from the side as well.
  b.box(x0 - 1.4, back, 0, w + 1.4, 0.35, H, wall, 0.05); b.box(x0 - 1.4, back + 0.35, 0.1, w + 1.2, 0.06, 0.9, c, 0.01); b.box(x0 - 1.4, back, 0, 0.35, edge - back, H, wall, 0.05); b.box(x1 - 0.35, back, 0, 0.35, edge - back, 1.1, wall, 0.03); b.at(0, 0, (b) => curtain(b, "x", x1 - 0.1, back + 0.3, 1.1, edge - back - 0.5, H - 1.2, "#a9def5", W, 1.7));
  // Roof: joined to the building, in the color of the brand.
  const rx = x0 - 2, rw = w + 2.4, ry = back - 0.3, rd = edge - back + 0.8; b.box(rx, ry, H, rw, rd, 0.5, c, 0.08); b.box(rx - 0.02, ry + rd, H + 0.16, rw + 0.04, 0.05, 0.12, W, 0.01);
  if (kind === 1) { const n = 14; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI, e = ((i + 1) / n) * Math.PI, p = (t, y) => [rx + rw / 2 - Math.cos(t) * (rw / 2 - 0.3), y, H + 0.5 + Math.sin(t) * 1.5], m = (a + e) / 2; b.quad(p(a, ry + 0.2), p(e, ry + 0.2), p(e, ry + rd - 0.2), p(a, ry + rd - 0.2), [-Math.cos(m), 0, Math.sin(m)], i % 2 ? pale : W); b.tri([rx + rw / 2, ry + rd - 0.2, H + 0.5], p(a, ry + rd - 0.2), p(e, ry + rd - 0.2), [0, 1, 0], null, null, pale); } }
  else if (kind === 2) b.gable(rx, ry, H + 0.5, rw, rd, 2, mix(c, "#000000", 0.12), "x", wall);
  else if (kind === 3) for (let i = 0; i < 4; i++) { const s = rw / 4, x = rx + i * s; b.quad([x, ry, H + 0.5], [x + s * 0.72, ry, H + 1.7], [x + s * 0.72, ry + rd, H + 1.7], [x, ry + rd, H + 0.5], [-0.5, 0, 0.86], i % 2 ? pale : c); b.quad([x + s * 0.72, ry, H + 1.7], [x + s, ry, H + 0.5], [x + s, ry + rd, H + 0.5], [x + s * 0.72, ry + rd, H + 1.7], [0.9, 0, 0.4], "#a9def5"); b.tri([x, ry + rd, H + 0.5], [x + s * 0.72, ry + rd, H + 1.7], [x + s, ry + rd, H + 0.5], [0, 1, 0], null, null, W); }
  else { panels(b, rx + 1, ry + 0.8, H + 0.5, rw - 5, rd - 2); b.at(rx + rw - 2, ry + rd / 2, (b) => cooler(b, 0, 0, 0), 0, 3.2, H + 0.5); }
  for (const x of [x0 + 5.4, x1 - 0.3]) { b.box(x - 0.16, edge - 0.1, 0, 0.32, 0.32, H, STEEL, 0.03); b.box(x - 0.24, edge - 0.18, 0, 0.48, 0.48, 0.5, "#ffc82e", 0.03); }
  // The lift: two posts with motors, and the pits of its arms. The arms move, so they are drawn elsewhere.
  for (const s of [-1, 1]) { b.box(lx + s * 1.75 - 0.2, ly - 0.25, 0.1, 0.4, 0.5, 3.5, "#2f7de0", 0.05); b.box(lx + s * 1.75 - 0.34, ly - 0.45, 0.1, 0.68, 0.9, 0.12, DARK, 0.02); b.box(lx + s * 1.75 - 0.24, ly - 0.3, 3.5, 0.48, 0.6, 0.2, "#ffc82e", 0.04); } b.box(lx - 1.6, ly - 0.1, 3.52, 3.2, 0.2, 0.14, "#2f7de0", 0.03); b.box(lx + 1.98, ly - 0.2, 1.3, 0.2, 0.4, 0.7, "#e8443a", 0.03);
  // Tools: a chest with drawers, a board on the wall with wrenches, and shelves.
  const Y = back + 0.5, chest = (x, y, k) => { b.box(x, y, 0.22, 1.7, 0.8, 1.35, k, 0.05); for (let i = 0; i < 4; i++) { b.box(x + 0.1, y + 0.8, 0.34 + i * 0.3, 1.5, 0.03, 0.24, mix(k, "#ffffff", 0.18), 0.01); b.box(x + 0.5, y + 0.83, 0.45 + i * 0.3, 0.7, 0.04, 0.05, W, 0.01); } b.box(x - 0.04, y - 0.04, 1.57, 1.78, 0.88, 0.07, DARK, 0.02); for (const u of [0.2, 1.4]) b.can(x + u, y + 0.65, 0.1, 0.1, 0.12, DARK, 1, 10); b.box(x + 0.25, y + 0.2, 1.64, 0.6, 0.3, 0.22, "#ffc82e", 0.03); b.can(x + 1.25, y + 0.4, 1.64, 0.12, 0.3, "#35a5e0", 0.8, 12); };
  chest(x0 + 6.4, Y, "#e8352b"); chest(x0 + 8.3, Y, "#e8352b"); b.box(x0 + 6.3, Y - 0.14, 2, 3.8, 0.08, 1.9, "#26313b", 0.02); for (let i = 0; i < 7; i++) { const x = x0 + 6.65 + i * 0.5, l = 0.7 + (i % 3) * 0.25; b.box(x, Y - 0.05, 3.65 - l, 0.1, 0.05, l, "#dfe7ee", 0.01); b.can(x + 0.05, Y - 0.02, 3.62 - l, 0.12, 0.05, "#dfe7ee", 1, 8); b.can(x + 0.05, Y - 0.02, 3.6, 0.13, 0.05, "#dfe7ee", 1, 8); }
  const shelf = x0 + 10.7; for (const u of [0, 3.2]) b.box(shelf + u, Y, 0.1, 0.1, 0.8, 3.5, DARK, 0.01); for (let i = 0; i < 4; i++) { const z = 0.5 + i * 0.95; b.box(shelf, Y, z, 3.3, 0.8, 0.08, STEEL, 0.01); for (let k = 0; k < 6; k++) { const x = shelf + 0.4 + k * 0.5, q = (k * 5 + i * 3) % 6, p = ["#ffb31f", "#e8443a", "#35a5e0", "#7cc84a", W, c][q]; if (q % 2) b.can(x, Y + 0.45, z + 0.08, 0.17, 0.42, p, 1, 12); else b.box(x - 0.19, Y + 0.25, z + 0.08, 0.38, 0.42, 0.48, p, 0.03); } }
  // Tires for everybody. Then oil and a compressor, or a post that charges, a screen and a battery on a trolley.
  for (const [x, y, n] of [[x1 - 1, -7.6, 4], [x1 - 1, -9, 3]]) for (let i = 0; i < n; i++) { b.can(x, y, 0.1 + i * 0.36, 0.55, 0.33, "#2b333b", 1, 22); b.can(x, y, 0.42 + i * 0.36, 0.3, 0.02, "#c9d2da", 1, 14); }
  const [px, py] = [15.8, -3];
  if (electric) { b.box(px + 2.6, py + 1.2, 0.1, 0.9, 0.7, 2.3, W, 0.08); b.box(px + 2.7, py + 1.9, 1.35, 0.7, 0.03, 0.7, "#133a2c", 0.01); b.box(px + 2.8, py + 1.92, 1.5, 0.3, 0.02, 0.4, "#58d64a", 0.01); b.box(px + 2.56, py + 1.16, 2.4, 0.98, 0.78, 0.14, "#58d64a", 0.03); b.stick([px + 2.6, py + 1.5, 1.6], [px + 2.1, py + 1.8, 0.5], 0.05, DARK, 6); b.stick([px + 2.1, py + 1.8, 0.5], [px + 2.5, py + 2, 0.9], 0.05, DARK, 6);
    b.box(px - 1.2, py, 0.42, 2.6, 1.5, 0.12, STEEL, 0.03); for (const [u, v] of [[-1, 0.2], [1.2, 0.2], [-1, 1.3], [1.2, 1.3]]) b.can(px + u, py + v, 0.1, 0.16, 0.3, DARK, 1, 12); b.box(px - 1.1, py + 0.1, 0.54, 2.4, 1.3, 0.4, "#33404c", 0.05); for (let i = 0; i < 4; i++) b.box(px - 1 + i * 0.58, py + 0.2, 0.94, 0.5, 1.1, 0.06, i % 2 ? "#58d64a" : "#35a5e0", 0.02); }
  else { for (const [i, k] of ["#2f7de0", "#e8443a", "#ffb31f"].entries()) { const x = px + i * 1.15 + 0.7, y = py + (i % 2) * 0.5 + 0.8; b.can(x, y, 0.1, 0.48, 1.25, k, 1, 20); for (const z of [0.5, 0.95]) b.can(x, y, z, 0.5, 0.05, mix(k, "#ffffff", 0.35), 1, 20); } b.box(px - 1.3, py + 0.5, 0.5, 1.6, 0.7, 0.7, "#e8443a", 0.2); b.box(px - 1, py + 0.6, 1.2, 0.6, 0.5, 0.4, DARK, 0.05); for (const u of [-1.05, 0.05]) b.can(px + u, py + 1.2, 0.1, 0.22, 0.35, DARK, 1, 12); }
}
/** The gate where test drives start: a roof on posts that is fixed to the building. */
function gate(b, c) {
  const [x, y] = SITE.gate; b.box(x - 4, y - 2.6, 4, 8.2, 5.4, 0.42, c, 0.08); b.box(x - 4.02, y + 2.8, 4.14, 8.24, 0.05, 0.12, W, 0.01); b.box(x + 4, y - 2.2, 4, 2.4, 2.6, 0.42, c, 0.05);
  for (const u of [-3.6, 3.4]) for (const v of [-2.2, 2.2]) { b.box(x + u - 0.17, y + v - 0.17, 0, 0.34, 0.34, 4, W, 0.04); b.box(x + u - 0.24, y + v - 0.24, 0, 0.48, 0.48, 0.55, "#ffc82e", 0.03); }
  // A chequered line on the ground, and arrows that show the way out.
  for (let i = 0; i < 12; i++) for (let j = 0; j < 2; j++) b.flat(x - 3 + i * 0.5, y + 4.1 + j * 0.5, 0.5, 0.5, (i + j) % 2 ? "#20303f" : "#ffffff", 0.05);
  for (let i = 0; i < 3; i++) { const v = y + 7 + i * 3.6; b.quad([x - 0.22, v, 0.05], [x + 0.22, v, 0.05], [x + 0.22, v + 1.1, 0.05], [x - 0.22, v + 1.1, 0.05], [0, 0, 1], "#ffffff"); b.tri([x - 0.75, v + 1.1, 0.05], [x + 0.75, v + 1.1, 0.05], [x, v + 2, 0.05], [0, 0, 1], null, null, "#ffffff"); }
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const X = x + s * 3.7, V = y + 5 + i * 2.1; if (s > 0 && i < 2) continue; b.can(X, V, 0, 0.28, 0.06, "#d9480f", 1, 10); b.can(X, V, 0.06, 0.2, 0.7, i % 2 ? "#ffffff" : "#ff6a1a", 0.25, 10); }
}
/** The middle line of the ring road as points with their way out. */
export function ring({ x, z, r }, off = 0) { const out = [], n = 10; for (const [cx, cy, from] of [[x - r, z - r, 0], [r - x, z - r, 1], [r - x, r - z, 2], [x - r, r - z, 3]]) for (let i = 0; i <= n; i++) { const a = ((from + i / n) * Math.PI) / 2; out.push([cx + Math.cos(a) * (r + off), cy + Math.sin(a) * (r + off)]); } return out; }
const band = (b, track, from, to, c, z) => { const p = ring(track, from), q = ring(track, to); p.forEach((a, i) => { const j = (i + 1) % p.length; b.quad([...a, z], [...p[j], z], [...q[j], z], [...q[i], z], [0, 0, 1], c); }); };
/** Everything on the ground that stays where it is. @returns {Bag} */
export function site({ id, color, electric, track }) {
  const b = new Bag(), r = random(hash(id)), { road, wall, start: [sx] } = track, half = road / 2;
  b.flat(-160, -160, 320, 320, "#86d45a", -0.06); for (let i = 0; i < 90; i++) { const x = (r() - 0.5) * 130, y = (r() - 0.5) * 100; b.flat(x, y, 2 + r() * 5, 1 + r() * 3, i % 2 ? "#7ccb52" : "#90db66", -0.05 + i * 0.0002); }
  band(b, track, -half - 0.5, half + 0.5, "#eef2f5", 0); band(b, track, -half, half, TAR, 0.012); b.flat(sx - 3.7, 8, 7.4, track.z - 8 - half + 0.6, "#eef2f5", 0.014); b.flat(sx - 3.2, 8, 6.4, track.z - 8 - half + 0.6, TAR, 0.02);
  // The dashes in the middle of the road, and a red and white kerb in the corners.
  { const p = ring(track); let left = 0, on = true; for (let i = 0; i < p.length; i++) { const a = p[i], q = p[(i + 1) % p.length], l = Math.hypot(q[0] - a[0], q[1] - a[1]), u = [(q[0] - a[0]) / (l || 1), (q[1] - a[1]) / (l || 1)]; for (let d = 0; d < l; ) { const s = Math.min(l - d, 2 - left); if (on) { const A = [a[0] + u[0] * d, a[1] + u[1] * d], B = [A[0] + u[0] * s, A[1] + u[1] * s], n = [-u[1] * 0.1, u[0] * 0.1]; b.quad([A[0] - n[0], A[1] - n[1], 0.03], [B[0] - n[0], B[1] - n[1], 0.03], [B[0] + n[0], B[1] + n[1], 0.03], [A[0] + n[0], A[1] + n[1], 0.03], [0, 0, 1], "#ffd23f"); } d += s; left += s; if (left >= 1.999) { left = 0; on = !on; } } }
    const o = ring(track, -half - 0.1), e = ring(track, -half - 0.8); for (let i = 0; i < o.length; i++) if (i % 11 < 10) b.quad([...o[i], 0.05], [...o[i + 1], 0.05], [...e[i + 1], 0.09], [...e[i], 0.09], [0, 0, 1], i % 2 ? "#ffffff" : "#e8352b"); }
  // The yard, the building, the bay and the gate.
  b.box(-20.5, -17, 0, 43, 33, 0.035, "#e6ebef", 0.01); for (let i = 1; i < 17; i++) b.flat(-20.5 + i * 2.5, -17, 0.05, 33, "#cdd6de", 0.04); for (let i = 1; i < 13; i++) b.flat(-20.5, -17 + i * 2.5, 43, 0.05, "#cdd6de", 0.04); b.flat(sx - 3.2, 3, 6.4, 13.2, TAR, 0.045);
  const show = id === "fair"; if (show) b.at(3, -1.5, (b) => fairHall(b, false, r), 0, 6, 0.04); else b.at(...SITE.building, (b) => (id === "ferrari" ? b.at(0.15, 0.9, (b) => ferrari(b), 0, 0.86) : dealers[id](b, color)), 0, SITE.k, 0.04); if (!show) bay(b, id, color, electric); gate(b, color);
  if (!show) for (let i = 0; i < 4; i++) b.flat(-6 + i * 3, 9.6, 0.12, 5, "#ffffff", 0.05); for (const [x, y] of show ? [] : [[-9.5, 7], [4, 7.4]]) b.at(x, y, (b) => { b.box(-0.8, -0.4, 0, 1.6, 0.8, 0.35, W, 0.05); flowers(b, -0.7, -0.3, 1.4, 0.6, [color, "#ffffff", "#ffd23f"], r); }, 0, 1); b.at(19.5, 9, (b) => tree(b, 0, 0, 1, r), 0, 3); b.at(-19, -12, (b) => tree(b, 0, 0, 1, r), 0, 3.2);
  for (const [i, x] of (show ? [20, 21.4] : [-5, 0, 21.4]).entries()) { b.can(x, 15.4, 0, 0.09, 6, STEEL, 0.7, 8); b.quad([x + 0.08, 15.4, 3.3], [x + 1.25, 15.4, 3.3], [x + 1.25, 15.4, 5.8], [x + 0.08, 15.4, 5.8], [0, 1, 0], i === 1 ? mix(color, "#ffffff", 0.6) : color); }
  b.at(0, 17.3, (b) => hedge(b, 0, 0, 5.6, 0.2, 0.26), 0, 3.6); b.at(-32, 0, (b) => { tree(b, 0, 0, 1, r); tree(b, 1.6, -2.4, 0.9, r); }, 0, 3); b.at(31, -4, (b) => { tree(b, 0, 0, 1, r); tree(b, -0.8, 2, 0.8, r); }, 0, 3);
  // A low wall of red and white blocks, and the trees behind it.
  const X = wall.x + 1.6, Y = wall.z + 1.6; for (const s of [-1, 1]) { for (let i = 0; i < 38; i++) b.box(-X + (i * 2 * X) / 38, s * Y - 0.3, 0, (2 * X) / 38 - 0.05, 0.6, 0.85, i % 2 ? "#ffffff" : "#e8352b", 0.06); for (let i = 0; i < 28; i++) b.box(s * X - 0.3, -Y + (i * 2 * Y) / 28, 0, 0.6, (2 * Y) / 28 - 0.05, 0.85, i % 2 ? "#ffffff" : "#e8352b", 0.06); }
  for (let i = 0; i < 44; i++) { const a = (i / 44) * Math.PI * 2 + r() * 0.06, k = 1 / Math.max(Math.abs(Math.cos(a)) / (X + 6 + r() * 9), Math.abs(Math.sin(a)) / (Y + 6 + r() * 9)); b.at(Math.cos(a) * k, Math.sin(a) * k, (b) => (i % 6 ? pine(b, 0, 0) : tree(b, 0, 0, 1, r)), 0, 3 + r() * 1.6); }
  return b;
}
/** The arms of the lift: they go up with the car. */
export const arms = () => { const b = new Bag(); for (const s of [-1, 1]) { b.box(s * 1.75 - 0.26, -0.3, 0, 0.52, 0.6, 0.55, "#ffc82e", 0.04); for (const v of [-0.85, 0.85]) { b.stick([s * 1.5, 0, 0.12], [s * 0.6, v, 0.12], 0.075, DARK, 6); b.can(s * 0.6, v, 0.12, 0.14, 0.14, "#e8443a", 1, 10); } } return b; };
/** The mechanic, looking to +y. The right arm with the wrench is a part of its own. */
export const mechanic = (c) => { const b = new Bag(), suit = mix(c, "#22405e", 0.45), skin = "#e8b48c"; for (const s of [-1, 1]) { b.box(s * 0.13 - 0.1, -0.08, 0, 0.2, 0.32, 0.12, "#26313b", 0.04); b.can(s * 0.13, 0, 0.1, 0.12, 0.46, suit, 0.95, 12); } b.can(0, 0, 0.5, 0.26, 0.52, suit, 0.85, 18); b.box(-0.27, 0.12, 0.55, 0.54, 0.14, 0.08, "#ffc82e", 0.02); b.stick([-0.24, 0, 0.95], [-0.36, 0.16, 0.6], 0.075, suit, 8); b.ball(-0.37, 0.18, 0.56, 0.085, skin); b.ball(0, 0, 1.27, 0.28, skin); b.can(0, -0.01, 1.38, 0.285, 0.13, c, 0.86, 18); b.ball(0, -0.01, 1.5, 0.245, c, 0.5, true); b.box(-0.17, 0.2, 1.38, 0.34, 0.2, 0.045, c, 0.02); for (const s of [-1, 1]) b.ball(s * 0.1, 0.255, 1.27, 0.036, "#20262d", 1.4); b.box(-0.07, 0.27, 1.13, 0.14, 0.02, 0.03, "#8a3d2a", 0.01); return b; };
export const wrench = (c) => { const b = new Bag(); b.stick([0, 0, 0], [0.06, 0.32, -0.08], 0.075, mix(c, "#22405e", 0.45), 8); b.ball(0.06, 0.36, -0.08, 0.085, "#e8b48c"); b.stick([0.06, 0.36, -0.2], [0.06, 0.4, 0.42], 0.035, "#dfe7ee", 8); b.ball(0.06, 0.41, 0.46, 0.085, "#dfe7ee"); return b; };
