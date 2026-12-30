// The garage of a stock car or a formula team: cars on one side, and on the other the rack with the cups and the big trophies of a world champion. live and soft draw the same.
import { isF1 } from "../../src/game/f1.ts";
import { stockCars, stockModel } from "../../src/game/nascar.ts";
import { circuits, tracks } from "../../src/game/nascar-sim.ts";
import { Bag, mix } from "../city/kit.js";

export const ROWS = 3, COLS = 8, PAGE = ROWS * COLS, CARS = 3;
const STEP = 1.14, X0 = -11.3, WALL = -5, CAR_X = [8, 11.9, 15.8], BIG_X = [-0.9, 0.75, 2.4, 4.05];
/** Where cup `i` of a page stands: the middle of its foot. */
export const slotOf = (i) => [X0 + (i % COLS) * STEP, WALL + 0.62, 0.62 + (ROWS - 1 - Math.floor(i / COLS)) * 1.36];
export const bigAt = (i) => [BIG_X[i % 4], WALL + 1.2, [0.95, 0.7, 0.5, 0.4][i % 4]];
/** The cars stand with their noses to you, a little turned. */
export const spotOf = (i, n) => ({ x: n === 1 ? 10.6 : CAR_X[i], z: 1.1, h: Math.PI / 2 + 0.42 });
/** Where the camera goes. */
export const VIEWS = {
  all: { name: "all", x: 3, y: 2.3, z: -1.5, yaw: 0, tilt: 10, wide: 19.5 },
  /** On a narrow picture, like that of a phone, the whole room would be tiny: this looks at the cars, the big trophies and the end of the rack. */
  near: { name: "near", x: 6.4, y: 1.75, z: 0.2, yaw: -10, tilt: 11, wide: 17 },
  cars: { name: "cars", x: 11.4, y: 1.35, z: 0.8, yaw: 4, tilt: 12, wide: 13.5 }, car: { name: "car", x: 10.6, y: 1.1, z: 1, yaw: 4, tilt: 11, wide: 8 },
  cups: { name: "cups", x: -3.6, y: 2.35, z: -4.4, yaw: 0, tilt: 6, wide: 17.4 },
};
/** Looks at one cup from near by. */
export const closeTo = ([x, y, z], big, name) => ({ name, x, y: z + (big ? 1.05 : 0.5), z: y, yaw: 10, tilt: 8, wide: big ? 5.4 : 2.9 });

const every = [...tracks, ...circuits];
/** The trophies of a champion stand on their own steps: the globe, and the cup of a difficulty. */
const big = (c) => c.metal === "world" || c.metal === "champ";
/** Where everything on the rack goes. @param {{ key: string; metal: 1 | 2 | 3 | "world" | "champ"; track: string }[]} cups */
export function laid(cups, page) { const tall = cups.filter(big).slice(0, 4), small = cups.filter((c) => !big(c)).slice(page * PAGE, page * PAGE + PAGE); return [...tall.map((c, i) => ({ ...c, big: true, at: bigAt(i) })), ...small.map((c, i) => ({ ...c, big: false, at: slotOf(i) }))]; }
export const pagesOf = (cups) => Math.max(1, Math.ceil(cups.filter((c) => !big(c)).length / PAGE));

/** The room. `color` is that of the team. */
export function room(color, dark = mix(color, "#0d1420", 0.55)) {
  const b = new Bag(), A = -12.8, B = 19, D = 14, T = 10, wide = B - A, wall = "#f4ead6";
  for (let i = 0; i < 32; i++) for (let j = 0; j < 19; j++) b.flat(A + (i * wide) / 32, WALL + j, wide / 32, 1, (i + j) % 2 ? "#e7ecef" : j > 3 && i > 18 ? mix(color, "#ffffff", 0.55) : "#cfd8de");
  b.box(A, WALL - 0.3, 0, wide, 0.3, T, wall, 0.02); b.box(A, WALL - 0.02, 0, wide, 0.1, 1, color, 0.02); b.box(A, WALL - 0.02, 1, wide, 0.12, 0.12, "#ffffff", 0.02); b.box(A, WALL, 5.5, wide, 0.16, 0.34, dark, 0.03); for (let i = 0; i < 40; i++) { const x = A + 0.2 + i * 0.79; b.tri([x, WALL + 0.14, 5.5], [x + 0.62, WALL + 0.14, 5.5], [x + 0.31, WALL + 0.14, 5.02], [0, 1, 0], null, null, [color, "#ffffff", "#ffd23f"][i % 3]); } for (let i = 0; i < 7; i++) { b.box(A + 1.2 + i * 4.4, WALL + 0.01, 6.6, 3, 0.1, 2, "#ffffff", 0.04); b.box(A + 1.35 + i * 4.4, WALL + 0.06, 6.75, 2.7, 0.1, 1.7, "#8fd0f2", 0.02); b.box(A + 2.62 + i * 4.4, WALL + 0.1, 6.75, 0.14, 0.1, 1.7, "#ffffff", 0.02); }
  for (const [x, w] of [[A - 0.3, 0.3], [B, 0.3]]) { b.box(x, WALL, 0, w, D - WALL - 5, T, mix(wall, "#c9a877", 0.16), 0.02); b.box(x === B ? x - 0.08 : x + 0.28, WALL, 0, 0.1, D - WALL - 5, 1, color, 0.02); }
  // The roller door behind the cars, a tool chest and a stack of tires.
  b.box(8.4, WALL + 0.02, 0, 6.6, 0.12, 3.9, dark, 0.03); for (let i = 0; i < 9; i++) b.box(8.7, WALL + 0.1, 0.12 + i * 0.4, 6, 0.1, 0.36, mix("#dfe6ea", color, i % 2 ? 0.1 : 0), 0.05); b.box(9.6, WALL + 0.16, 2.35, 4.2, 0.1, 0.8, "#35536b", 0.04);
  b.box(16, WALL + 0.25, 0, 2.2, 0.8, 1.35, color, 0.06); for (let i = 0; i < 4; i++) { b.box(16.1, WALL + 1.03, 0.16 + i * 0.29, 2, 0.05, 0.23, mix(color, "#ffffff", 0.22), 0.03); b.box(16.75, WALL + 1.08, 0.25 + i * 0.29, 0.7, 0.04, 0.05, "#ffffff", 0.01); } b.can(16.5, WALL + 0.6, 1.35, 0.13, 0.32, "#ffc82e", 0.8, 12); b.box(17.1, WALL + 0.45, 1.35, 0.6, 0.35, 0.16, "#2f3a44", 0.03);
  for (const [x, n] of [[5.9, 4], [6.75, 3]]) for (let i = 0; i < n; i++) { b.can(x, WALL + 0.72, i * 0.33, 0.4, 0.3, "#22262b", 1, 20); b.can(x, WALL + 0.72, i * 0.33 + 0.28, 0.24, 0.03, i % 2 ? "#ffd23f" : "#c7d0d7", 1, 16); }
  // The rack for the cups: a dark back, so the metal shines, and light boards.
  const l = X0 - STEP / 2 - 0.1, w = COLS * STEP + 0.2; b.box(l, WALL + 0.06, 0.3, w, 0.1, ROWS * 1.36 + 0.42, "#23303f", 0.03); for (let r = 0; r <= ROWS; r++) { const z = 0.5 + r * 1.36; b.box(l - 0.08, WALL + 0.1, z, w + 0.16, 0.95, 0.12, "#c98a4b", 0.03); b.box(l - 0.08, WALL + 1.02, z - 0.02, w + 0.16, 0.05, 0.16, "#ffd23f", 0.02); if (r < ROWS) b.box(l + 0.1, WALL + 0.2, z + 1.28, w - 0.2, 0.1, 0.05, "#fff6cf", 0.02); }
  for (const x of [l - 0.12, l + w - 0.02]) b.box(x, WALL + 0.06, 0, 0.16, 1.02, ROWS * 1.36 + 0.78, "#a86a32", 0.03);
  // Steps for the trophies of a world champion, on a red carpet.
  b.flat(-1.75, WALL + 0.1, 6.7, 3.4, "#b3202c", 0.012); b.flat(-1.6, WALL + 0.1, 6.4, 3.25, "#d8343f", 0.02); BIG_X.forEach((x, i) => { const h = bigAt(i)[2]; b.box(x - 0.68, WALL + 0.52, 0, 1.36, 1.36, h - 0.06, "#2b2030", 0.05); b.box(x - 0.74, WALL + 0.46, h - 0.08, 1.48, 1.48, 0.08, "#ffd23f", 0.03); });
  return b;
}
const metals = { 1: ["#ffc62e", "#ffe48a", "#c98a10"], 2: ["#cdd6de", "#f4f8fb", "#8f9ba6"], 3: ["#d08a52", "#f0b98a", "#8f5426"] };
/** A lathe: rings of [radius, height] from the foot up. */
const lathe = (b, x, y, z, rings, c, n = 24) => { for (let i = 1; i < rings.length; i++) { const [r, h] = rings[i - 1], [R, H] = rings[i], col = typeof c === "function" ? c(i) : c; if (H - h < 0.002) continue; b.can(x, y, z + h, Math.max(0.004, r), H - h, col, Math.max(0.004, R) / Math.max(0.004, r), n); } };
const star = (b, x, y, z, r, c, deep = 0.05) => { const p = Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.45 : r; return [x + Math.cos(a) * q, z + Math.sin(a) * q]; }); for (let i = 0; i < 10; i++) { const [a, e] = p[i], [m, n] = p[(i + 1) % 10]; for (const s of [-1, 1]) b.tri([x, y + s * deep * 1.8, z], [a, y, e], [m, y, n], [Math.cos((i + 0.5) * 0.628 + 1.57) * 0.4, s, Math.sin((i + 0.5) * 0.628 + 1.57) * 0.4], null, null, c); } };
/** One cup, standing at 0. The metal says the place, and the shape and the ring in its color say the track. @param {{ metal: 1 | 2 | 3 | "world" | "champ"; track: string; d: string }} t */
export function cup(t) {
  const b = new Bag(), at = every.findIndex((x) => x.id === t.track), tint = every[at]?.color[1] ?? "#8a2be2";
  if (t.metal === "champ") {
    // The cup of a whole season on one difficulty: tall, with two big ears and a band in its color.
    const [m, hi, lo] = metals[t.d === "hard" ? 1 : t.d === "medium" ? 2 : 3], ring = { easy: "#22b573", medium: "#1f7ae0", hard: "#e8343a" }[t.d] ?? "#8a5cf0"; b.box(-0.46, -0.38, 0, 0.92, 0.76, 0.28, "#1c2029", 0.05); b.box(-0.38, -0.31, 0.28, 0.76, 0.62, 0.1, ring, 0.03);
    lathe(b, 0, 0, 0.38, [[0.27, 0], [0.22, 0.06], [0.08, 0.16], [0.07, 0.4], [0.15, 0.47], [0.1, 0.54], [0.24, 0.72], [0.37, 1.02], [0.41, 1.34], [0.45, 1.38], [0.45, 1.43]], (i) => (i > 8 ? hi : i % 2 ? m : lo), 32); lathe(b, 0, 0, 1.36, [[0.392, 0], [0.42, 0.04], [0.42, 0.14], [0.405, 0.18]], ring, 32); b.can(0, 0, 1.79, 0.4, 0.012, lo, 1, 28);
    for (const s of [-1, 1]) { const q = [[0.4, 1.62], [0.66, 1.66], [0.72, 1.4], [0.55, 1.14], [0.26, 1.1]].map(([x, z]) => [s * x, 0, z]); for (let i = 1; i < q.length; i++) b.stick(q[i - 1], q[i], 0.05, hi, 8); b.ball(s * 0.69, 0, 1.66, 0.07, m); } star(b, 0, 0.42, 1.2, 0.13, hi, 0.03); star(b, 0, 0, 2.08, 0.26, hi, 0.07); return b;
  }
  if (t.metal === "world") {
    const [m, hi, lo] = metals[1], ring = { easy: "#22b573", medium: "#1f7ae0", hard: "#e8343a" }[t.d] ?? "#8a5cf0"; b.box(-0.52, -0.42, 0, 1.04, 0.84, 0.3, "#1c2029", 0.05); b.box(-0.44, -0.35, 0.3, 0.88, 0.7, 0.1, ring, 0.03);
    lathe(b, 0, 0, 0.4, [[0.3, 0], [0.26, 0.06], [0.12, 0.16], [0.09, 0.42], [0.16, 0.5], [0.11, 0.58], [0.3, 0.82]], (i) => (i % 2 ? m : lo), 28);
    for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283; b.stick([Math.cos(a) * 0.29, Math.sin(a) * 0.29, 0.44], [Math.cos(a) * 0.5, Math.sin(a) * 0.5, 1.5], 0.035, i % 2 ? hi : m, 7); }
    // The world, held by eight arms, with a crown of stars.
    b.ball(0, 0, 1.62, 0.44, "#2f9be8"); for (const [x, y, z, r] of [[0.16, 0.33, 1.74, 0.17], [-0.2, 0.32, 1.56, 0.15], [0.02, 0.38, 1.46, 0.1], [0.36, 0.1, 1.6, 0.15], [-0.36, 0.1, 1.76, 0.14], [0.1, -0.34, 1.7, 0.17]]) b.ball(x, y, z, r, "#ffcf3d"); lathe(b, 0, 0, 1.58, [[0.5, 0], [0.53, 0.04], [0.5, 0.08]], hi, 32); lathe(b, 0, 0, 2.05, [[0.07, 0], [0.1, 0.05], [0.05, 0.12]], m, 16); star(b, 0, 0, 2.36, 0.24, hi, 0.07);
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) b.stick([s * (0.42 + i * 0.05), 0, 0.98 + i * 0.05], [s * (0.72 + i * 0.05), 0, 1.36 + i * 0.27], 0.05 - i * 0.006, i % 2 ? hi : m, 7); return b;
  }
  const [m, hi, lo] = metals[t.metal], high = [1, 0.92, 0.84][t.metal - 1], shape = at % 4; b.box(-0.25, -0.2, 0, 0.5, 0.4, 0.17, "#1c2029", 0.025); b.box(-0.2, -0.16, 0.17, 0.4, 0.32, 0.05, tint, 0.015);
  const k = high; if (shape === 0) { lathe(b, 0, 0, 0.22, [[0.12, 0], [0.05, 0.05], [0.035, 0.14 * k], [0.07, 0.19 * k], [0.19, 0.32 * k], [0.215, 0.52 * k], [0.235, 0.54 * k]], (i) => (i === 3 ? lo : i === 6 ? hi : m)); b.can(0, 0, 0.22 + 0.535 * k, 0.2, 0.006, lo, 1, 24); for (const s of [-1, 1]) { const q = [[0.2, 0.46], [0.33, 0.46], [0.35, 0.34], [0.26, 0.24], [0.15, 0.25]].map(([x, z]) => [s * x, 0, 0.22 + z * k]); for (let i = 1; i < q.length; i++) b.stick(q[i - 1], q[i], 0.024, hi, 7); } star(b, 0, 0.205, 0.22 + 0.42 * k, 0.07, hi, 0.02); }
  else if (shape === 1) { lathe(b, 0, 0, 0.22, [[0.12, 0], [0.045, 0.06], [0.035, 0.28 * k], [0.09, 0.32 * k]], (i) => (i === 3 ? lo : m)); b.ball(0, 0, 0.22 + 0.46 * k, 0.16, m); lathe(b, 0, 0, 0.22 + 0.43 * k, [[0.17, 0], [0.2, 0.03], [0.17, 0.06]], tint); star(b, 0, 0, 0.22 + 0.72 * k, 0.12, hi, 0.04); }
  else if (shape === 2) { lathe(b, 0, 0, 0.22, [[0.13, 0], [0.06, 0.05], [0.05, 0.1 * k]], m); for (const s of [-1, 0, 1]) b.stick([s * 0.06, 0, 0.3], [s * 0.15, 0, 0.22 + 0.5 * k], 0.03, s ? m : hi, 8); lathe(b, 0, 0, 0.22 + 0.44 * k, [[0.13, 0], [0.24, 0.05], [0.25, 0.09]], (i) => (i > 1 ? hi : m)); b.can(0, 0, 0.22 + 0.53 * k, 0.21, 0.09, "#23282f", 1, 20); b.can(0, 0, 0.22 + 0.6 * k, 0.12, 0.05, hi, 1, 16); }
  else { lathe(b, 0, 0, 0.22, [[0.12, 0], [0.05, 0.06], [0.07, 0.16 * k], [0.13, 0.3 * k], [0.1, 0.46 * k], [0.15, 0.56 * k], [0.17, 0.58 * k]], (i) => (i % 3 ? m : lo)); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) b.stick([s * 0.1, 0, 0.22 + (0.2 + i * 0.08) * k], [s * (0.3 - i * 0.02), 0, 0.22 + (0.34 + i * 0.13) * k], 0.022, i % 2 ? m : hi, 6); star(b, 0, 0.13, 0.22 + 0.3 * k, 0.07, tint, 0.02); }
  return b;
}
/** The words on the wall and at the foot of each cup. [text, x, height, z, wide, high] */
export const board = [-7.3, 5.1, WALL + 0.24, 5.6, 0.5];
export const plateOf = (c) => (c.big ? { x: c.at[0], y: c.at[2] + 0.15, z: c.at[1] + 0.435, w: 0.96, h: 0.24 } : { x: c.at[0], y: c.at[2] - 0.035, z: WALL + 1.09, w: 1.02, h: 0.16 });
/** The model that wears a color, for a car that has none of its own. */
export const paintOf = (model) => isF1(model) ? "#ffffff" : stockModel(model).livery.base; export const kinds = stockCars.length;
