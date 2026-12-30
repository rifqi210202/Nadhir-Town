// The inside of the motor show in 3D, without a camera: the hall, a booth for every brand and the people. x runs to the right, y to the viewer and z up, in metres.
// live.js draws it with the graphics card, soft.js without one.
import { Bag, mix, random } from "../city/kit.js";
import * as T from "../city/things.js";

const W = "#fbfdff", DARK = "#26313b", STEEL = "#c9d3dc", GOLD = "#ffc82e", hash = (t) => [...t].reduce((n, c) => (Math.imul(n, 31) + c.charCodeAt(0)) >>> 0, 7);
/** The booths stand in rows, all of them with their front to the entrance. */
export const HALL = { cols: 7, px: 10.6, py: 13.4 };
export const rowsOf = (n) => Math.ceil(n / HALL.cols);
/** The middle of a booth. The way through the hall goes along the first row and back along the next. */
export function spotOf(i, n) { const row = Math.floor(i / HALL.cols), k = i % HALL.cols, col = row % 2 ? HALL.cols - 1 - k : k; return { x: (col - (HALL.cols - 1) / 2) * HALL.px, y: ((rowsOf(n) - 1) / 2 - row) * HALL.py }; }
/** Where the cars stand on a booth: the one on the turning stage first. `h` is where the nose points. */
export const CARS = [{ x: 0, y: 0.75, z: 0.5, h: Math.PI / 2 - 0.62 }, { x: -2.95, y: -0.35, z: 0.24, h: Math.PI / 2 + 0.42 }, { x: 2.95, y: -0.35, z: 0.24, h: Math.PI / 2 - 0.42 }];
/** The name above a booth: the middle, and how wide and high. */
export const SIGN = { y: -2.55, z: 4.42, w: 6.6, h: 1.1 };

/** One booth around its own middle. There are five kinds, so neighbors do not look alike. */
export function booth({ id, color: c, luxury }) {
  const b = new Bag(), r = random(hash(id)), kind = hash(id) % 5, wall = luxury ? "#33414e" : W, pale = mix(c, "#ffffff", 0.72), deep = mix(c, "#000000", 0.18), trim = luxury ? GOLD : W, X = 4.45, Y0 = -3.1, Y1 = 2.75;
  // The floor of the booth: a step with a strip of light, and a carpet of the brand.
  b.box(-X, Y0, 0, X * 2, Y1 - Y0, 0.16, luxury ? "#3b4a58" : "#f3f7fa", 0.05); b.box(-X + 0.1, Y1 - 0.02, 0.05, X * 2 - 0.2, 0.04, 0.05, c, 0.01); b.flat(-X + 0.25, Y0 + 0.3, X * 2 - 0.5, Y1 - Y0 - 0.55, pale, 0.165); b.flat(-X + 0.25, Y1 - 0.75, X * 2 - 0.5, 0.16, c, 0.17); for (let i = 0; i < 8; i++) b.flat(-X + 0.35 + i * 1.08, Y0 + 0.4, 0.5, Y1 - Y0 - 1.4, mix(pale, "#ffffff", 0.35), 0.168);
  // The stage that turns, and flat pads for the other two.
  const [hero, ...sides] = CARS; b.can(hero.x, hero.y, 0.16, 1.72, 0.12, W, 1, 40); b.can(hero.x, hero.y, 0.28, 1.6, 0.16, c, 0.97, 40); b.can(hero.x, hero.y, 0.44, 1.5, 0.05, "#e9eff4", 1, 40); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; b.ball(hero.x + Math.cos(a) * 1.63, hero.y + Math.sin(a) * 1.63, 0.29, 0.05, "#fff3b0"); }
  for (const s of sides) { b.box(s.x - 1.18, s.y - 1.55, 0.16, 2.36, 3.1, 0.07, trim, 0.03); b.flat(s.x - 1.08, s.y - 1.45, 2.16, 2.9, luxury ? "#56646f" : "#dfe7ee", 0.235); }
  // The wall behind: white or dark, with a big screen.
  const back = Y0 + 0.1; b.box(-X + 0.1, back, 0.1, X * 2 - 0.2, 0.26, 3.5, wall, 0.05); b.box(-X + 0.1, back + 0.26, 0.16, X * 2 - 0.2, 0.05, 0.4, c, 0.01);
  const screen = (x, z, w, h, seed) => { b.box(x - w / 2 - 0.07, back + 0.26, z - 0.07, w + 0.14, 0.08, h + 0.14, DARK, 0.03); const y = back + 0.345, R = random(seed), up = mix(c, "#ffffff", 0.55), low = mix(c, "#1a2a44", 0.35); b.quad([x - w / 2, y, z], [x + w / 2, y, z], [x + w / 2, y, z + h], [x - w / 2, y, z + h], [0, 1, 0], "#ffffff"); const n = 6; for (let i = 0; i < n; i++) { const k = z + (i * h) / n; b.quad([x - w / 2, y + 0.004, k], [x + w / 2, y + 0.004, k], [x + w / 2, y + 0.004, k + h / n], [x - w / 2, y + 0.004, k + h / n], [0, 1, 0], mix(low, up, i / (n - 1))); } // hills and a road
    for (let i = 0; i < 5; i++) { const u = x - w / 2 + ((i + 0.5) * w) / 5, t = h * (0.3 + R() * 0.3), v = w / 5; b.tri([Math.max(x - w / 2, u - v), y + 0.008, z + h * 0.18], [Math.min(x + w / 2, u + v), y + 0.008, z + h * 0.18], [u, y + 0.008, z + t + h * 0.12], [0, 1, 0], null, null, mix(low, "#ffffff", 0.18 + (i % 2) * 0.12)); } b.quad([x - w / 2, y + 0.012, z], [x + w / 2, y + 0.012, z], [x + w / 2, y + 0.012, z + h * 0.2], [x - w / 2, y + 0.012, z + h * 0.2], [0, 1, 0], "#33414e"); for (let i = 0; i < 6; i++) b.quad([x - w / 2 + (i + 0.2) * (w / 6), y + 0.016, z + h * 0.09], [x - w / 2 + (i + 0.7) * (w / 6), y + 0.016, z + h * 0.09], [x - w / 2 + (i + 0.7) * (w / 6), y + 0.016, z + h * 0.12], [x - w / 2 + (i + 0.2) * (w / 6), y + 0.016, z + h * 0.12], [0, 1, 0], "#ffd23f"); };
  screen(0, 1.35, 3.5, 1.75, hash(id)); for (const s of [-1, 1]) if (kind !== 2) screen(s * 3.15, 1.6, 1.7, 1.2, hash(id) + s); else for (let i = 0; i < 3; i++) b.box(s * 3.15 - 0.75, back + 0.26, 0.9 + i * 0.8, 1.5, 0.12, 0.5, i % 2 ? pale : c, 0.03);
  // What frames it: towers, an arch, fins, a canopy, or rings.
  if (kind === 0) for (const s of [-1, 1]) { b.box(s * (X - 0.25) - 0.3, back - 0.05, 0.1, 0.6, 0.6, 5.1, c, 0.08); b.box(s * (X - 0.25) - 0.31, back + 0.5, 4.3, 0.62, 0.08, 0.28, trim, 0.02); }
  if (kind === 1) { const n = 16, R = X - 0.2; for (let i = 0; i < n; i++) { const p = (j, k) => { const a = Math.PI * (1 - j / n); return [Math.cos(a) * R * k, 3.7 + Math.sin(a) * 3.1 * k]; }, [x, z] = p(i, 1), [u, v] = p(i + 1, 1), [e, f] = p(i, 0.92), [g, h] = p(i + 1, 0.92), m = Math.PI * (1 - (i + 0.5) / n); b.quad([x, back + 0.5, z], [u, back + 0.5, v], [g, back + 0.5, h], [e, back + 0.5, f], [0, 1, 0], c); b.quad([x, back - 0.1, z], [u, back - 0.1, v], [u, back + 0.5, v], [x, back + 0.5, z], [Math.cos(m), 0, Math.sin(m)], deep); b.quad([e, back - 0.1, f], [g, back - 0.1, h], [g, back + 0.5, h], [e, back + 0.5, f], [-Math.cos(m), 0, -Math.sin(m)], pale); } for (const s of [-1, 1]) b.box(s * R - (s > 0 ? 0.35 : 0), back - 0.1, 0.1, 0.35, 0.6, 3.7, c, 0.03); }
  if (kind === 2) for (let i = 0; i < 7; i++) for (const s of [-1, 1]) { const x = s * (X - 0.15 - i * 0.13), h = 5 - i * 0.24; b.box(x - 0.04, back + 0.1 - i * 0.02, 0.1, 0.08, 0.7, h, i % 2 ? pale : c, 0.02); }
  if (kind === 3) { b.box(-X, back - 0.05, 5.85, X * 2, 2.1, 0.22, c, 0.07); b.box(-X + 0.15, back + 0.1, 5.82, X * 2 - 0.3, 1.8, 0.04, "#fff7dc", 0.01); for (const s of [-1, 1]) b.box(s * (X - 0.2) - 0.1, back + 1.7, 0.1, 0.2, 0.2, 5.8, trim, 0.03); }
  if (kind === 4) for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) b.can(s * (X - 0.55), back + 0.35, 0.1 + i * 1.25, 0.5 - i * 0.03, 1.12, i % 2 ? pale : c, 0.97, 24); b.ball(s * (X - 0.55), back + 0.35, 5.3, 0.36, trim); }
  // The sign hangs from two cables. Lamps shine on the cars.
  b.box(-SIGN.w / 2 - 0.12, SIGN.y - 0.2, SIGN.z - 0.12, SIGN.w + 0.24, 0.18, SIGN.h + 0.24, trim, 0.05); for (const s of [-1, 1]) b.stick([s * 2.6, SIGN.y - 0.1, SIGN.z + SIGN.h], [s * 2.6, SIGN.y - 0.1, 12], 0.02, "#8a97a3", 4);
  b.box(-X + 0.5, 1.1, 5.9, X * 2 - 1, 0.12, 0.12, STEEL, 0.01); b.box(-X + 0.5, 1.1, 6.2, X * 2 - 1, 0.12, 0.08, STEEL, 0.01); for (let i = 0; i < 9; i++) b.stick([-X + 0.6 + i * 0.97, 1.16, 5.96], [-X + 1.05 + i * 0.97 - (i > 7 ? 0.3 : 0), 1.16, 6.2], 0.02, STEEL, 4); for (const s of [-1, 1]) b.stick([s * 3.6, 1.16, 6.2], [s * 3.6, 1.16, 12], 0.02, "#8a97a3", 4); for (const x of [-2.9, -1, 1, 2.9]) { b.can(x, 1.16, 5.62, 0.16, 0.3, DARK, 0.7, 12); b.can(x, 1.16, 5.6, 0.15, 0.02, "#fff3b0", 1, 12); }
  // The counter with leaflets and a screen, plants, and a rope in front of the stage.
  b.box(3.25, 1.35, 0.16, 1, 0.5, 0.95, W, 0.08); b.box(3.23, 1.84, 0.4, 1.04, 0.03, 0.5, c, 0.02); b.box(3.2, 1.3, 1.11, 1.1, 0.6, 0.06, deep, 0.02); for (let i = 0; i < 3; i++) b.box(3.3 + i * 0.2, 1.45, 1.17, 0.15, 0.22, 0.05 + i * 0.02, [c, GOLD, "#35a5e0"][i], 0.005); b.box(3.95, 1.42, 1.17, 0.04, 0.2, 0.2, DARK, 0.01); b.box(3.82, 1.5, 1.32, 0.34, 0.03, 0.24, "#35a5e0", 0.01);
  for (const [x, y] of [[-4.05, 2.3], [-4.05, -2.35], [4.05, -2.35]]) { b.can(x, y, 0.16, 0.2, 0.34, luxury ? GOLD : W, 1.2, 16); b.bush(x, y, 0.8, 0.34, "#4f9a3c", x + y, 1.25); }
  const post = (x, y) => { b.can(x, y, 0.16, 0.12, 0.04, GOLD, 1, 12); b.can(x, y, 0.2, 0.03, 0.6, GOLD, 1, 8); b.ball(x, y, 0.83, 0.05, GOLD); }; for (const x of [-1.9, -0.65, 0.65, 1.9]) post(x, 2.55); for (const x of [-1.9, -0.65, 0.65]) { const m = x + 0.63; b.stick([x, 2.55, 0.74], [m, 2.55, 0.6], 0.025, "#d3121d", 6); b.stick([m, 2.55, 0.6], [x + 1.27, 2.55, 0.74], 0.025, "#d3121d", 6); }
  // Balloons at the corner of every other booth.
  if (r() > 0.45) for (let i = 0; i < 5; i++) { const a = i * 1.26, x = -3.6 + Math.cos(a) * 0.22, y = 2.1 + Math.sin(a) * 0.22, z = 2.5 + (i % 3) * 0.28; b.stick([-3.6, 2.1, 0.3], [x, y, z - 0.22], 0.008, "#8a97a3", 3); b.ball(x, y, z, 0.2, [c, GOLD, W, pale, "#ff6f91"][i], 1.18); }
  return b;
}

/** The hall around it all: a polished floor, carpets between the rows, tall windows and long banners. */
export function hall(n) {
  const b = new Bag(), rows = rowsOf(n), X = (HALL.cols * HALL.px) / 2 + 5, Y = (rows * HALL.py) / 2 + 2, F = Y + 12, colors = ["#e8352b", GOLD, "#28a6e0", "#58c04a", "#9a6be0"];
  b.flat(-X - 30, -Y - 30, X * 2 + 60, Y + F + 70, "#d9e2ea", -0.02); for (let i = 0; i < 16; i++) for (let j = 0; j < 20; j++) { const w = (X * 2) / 16, d = (Y + F) / 20; b.flat(-X + i * w + 0.03, -Y + j * d + 0.03, w - 0.06, d - 0.06, (i + j) % 2 ? "#eef3f7" : "#e4ebf1", 0); }
  for (let j = 0; j < rows; j++) { const y = ((rows - 1) / 2 - j) * HALL.py + 4.5; b.flat(-X + 1.5, y, X * 2 - 3, 3.6, "#2f7de0", 0.012); b.flat(-X + 1.5, y + 0.2, X * 2 - 3, 0.12, "#ffffff", 0.016); b.flat(-X + 1.5, y + 3.28, X * 2 - 3, 0.12, "#ffffff", 0.016); for (let i = 0; i < 12; i++) b.can(-X + 5 + i * 6.7, y + 1.8, 0.012, 0.42, 0.006, i % 2 ? "#5b9ff0" : "#4a90ea", 1, 20); }
  // The far wall and the two sides, with windows between white ribs, and a row of banners.
  const wall = (x, y, w, turn) => b.at(x, y, (b) => { b.box(0, -0.4, 0, w, 0.4, 13, "#e9f0f5", 0.02); b.box(0, 0, 0, w, 0.08, 1.2, "#1f63c4", 0.01); const k = Math.round(w / 5.2); for (let i = 0; i < k; i++) { const u = (i * w) / k; b.box(u + 0.5, 0.01, 2.2, w / k - 1, 0.03, 9.6, "#a9def5", 0.01); for (let v = 1; v < 5; v++) b.box(u + 0.5, 0.03, 2.2 + v * 1.92, w / k - 1, 0.05, 0.1, W, 0.01); b.box(u + w / k / 2 - 0.05, 0.03, 2.2, 0.1, 0.05, 9.6, W, 0.01); b.box(u - 0.25, 0, 0, 0.5, 0.5, 13, W, 0.04); const c = colors[i % 5]; b.box(u + w / k / 2 - 0.7, 0.3, 4.2, 1.4, 0.05, 6.2, c, 0.01); b.box(u + w / k / 2 - 0.5, 0.36, 8.9, 1, 0.02, 1, W, 0.01); for (let q = 0; q < 3; q++) b.box(u + w / k / 2 - 0.5, 0.36, 5 + q * 0.5, 1, 0.02, 0.2, mix(c, "#ffffff", 0.6), 0.005); } }, turn);
  wall(-X, -Y, X * 2, 0); wall(-X, F + 6, Y + F + 6, 3); wall(X, -Y, Y + F + 6, 1);
  // Beams across the hall with lamps, far up, and banners that hang over the ways.
  for (let j = 0; j < rows; j++) { const y = ((rows - 1) / 2 - j) * HALL.py + 6.3; for (let i = 0; i < 6; i++) { const x = (i - 2.5) * HALL.px, c = colors[(i + j) % 5]; b.box(x - 0.75, y - 0.02, 6.9, 1.5, 0.04, 2.5, c, 0.01); b.box(x - 0.55, y + 0.02, 8.1, 1.1, 0.012, 0.9, W, 0.005); b.box(x - 0.55, y + 0.02, 7.3, 1.1, 0.012, 0.3, mix(c, "#ffffff", 0.6), 0.005); for (const s of [-0.7, 0.7]) b.stick([x + s, y, 9.4], [x + s, y, 13], 0.015, "#8a97a3", 3); } }
  // Behind the entrance: the desk of the organiser with a star, plants and a photo wall.
  b.box(-3, Y + 5, 0, 6, 1.2, 1.1, W, 0.12); b.box(-3.04, Y + 6.18, 0.3, 6.08, 0.05, 0.5, "#e8352b", 0.02); b.box(-3.1, Y + 4.9, 1.1, 6.2, 1.4, 0.08, GOLD, 0.03); for (const s of [-1, 1]) { b.can(s * 4.2, Y + 5.6, 0, 0.42, 0.6, W, 1.2, 18); b.bush(s * 4.2, Y + 5.6, 1.3, 0.75, "#4f9a3c", s, 1.3); }
  for (const s of [-1, 1]) { b.box(s * 14 - 3, Y + 4.4, 0, 6, 0.3, 3.4, "#1f63c4", 0.06); for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) b.box(s * 14 - 2.7 + i * 1.12, Y + 4.7, 0.5 + j * 0.95, 0.9, 0.03, 0.7, colors[(i + j * 2) % 5], 0.02); }
  return b;
}

const SKIN = ["#f2c7a0", "#e3aa7c", "#c98a5c", "#a86c42"], HAIR = ["#2b1d14", "#4a2c19", "#1b1b1f", "#6b3a1e"], CLOTH = ["#ff8a5c", "#4fb3e8", "#ffd05c", "#7bc96a", "#e87fb0", "#a58be8", "#ffffff", "#5fc9bd"];
/** Eight people, looking to +y. `dress` is white and gets a color for each of them, `arm` turns around the shoulder at `ARM`. The first five work here. */
export const PEOPLE = 8, STAFF = 5, ARM = [0.225, 0, 0.98];
export function figure(v) {
  const dress = new Bag(), body = new Bag(), arm = new Bag(), skin = SKIN[[0, 1, 0, 2, 1, 1, 0, 2][v]], hair = HAIR[v % 4], man = v === 4 || v === 5 || v === 7, staff = v < STAFF, low = man ? "#33475f" : skin, n = 12;
  // Legs and shoes.
  for (const s of [-1, 1]) { body.can(s * 0.095, 0, 0.07, man ? 0.085 : 0.062, 0.44, v === 2 ? "#33414e" : v === 6 ? "#4a6fae" : low, man ? 0.95 : 1.15, 10); body.box(s * 0.095 - 0.075, -0.09, 0, 0.15, 0.25, 0.09, man ? "#1e262d" : staff ? "#fbfdff" : "#d9534a", 0.03); }
  // A blazer with a skirt to the knee, or a long one, or a shirt and trousers. Everybody who works here has a scarf and a badge.
  if (man || v === 6) { dress.can(0, 0, 0.5, 0.2, 0.52, "#ffffff", 0.88, 18); body.can(0, 0, 0.46, 0.195, 0.08, v === 6 ? "#4a6fae" : low, 1, 16); } else { dress.can(0, 0, v === 2 ? 0.14 : 0.34, v === 2 ? 0.29 : 0.27, v === 2 ? 0.52 : 0.32, "#ffffff", 0.62, 20); dress.can(0, 0, 0.64, 0.165, 0.4, "#ffffff", 1.12, 18); body.can(0, 0, 0.635, 0.178, 0.05, "#fbfdff", 1, 18); }
  body.can(0, 0, 0.99, 0.1, 0.12, v === 2 ? "#ffffff" : skin, 0.8, 12); if (staff) { body.can(0, 0.005, 0.985, 0.155, 0.06, GOLD, 0.75, 14); body.box(-0.03, 0.15, 0.86, 0.06, 0.02, 0.13, GOLD, 0.008); body.box(0.065, 0.165, 0.84, 0.075, 0.016, 0.055, "#ffffff", 0.004); }
  // The head is large, as everything here.
  const H = 1.28; body.ball(0, 0, H, 0.235, skin, 0.98); for (const s of [-1, 1]) { body.can(s * 0.085, 0.205, H - 0.035, 0.03, 0.062, "#20262d", 0.75, 8); body.box(s * 0.085 - 0.006, 0.228, H + 0.005, 0.016, 0.012, 0.018, "#ffffff", 0); body.box(s * 0.145 - 0.032, 0.172, H - 0.085, 0.064, 0.022, 0.028, mix(skin, "#ff6f6f", 0.5), 0.008); } body.box(-0.05, 0.212, H - 0.112, 0.1, 0.016, 0.024, "#b8433a", 0.008);
  if (v === 2) { // a hijab
    dress.ball(0, -0.025, H + 0.02, 0.262, "#ffffff", 1.02); dress.can(0, -0.02, 0.9, 0.225, 0.26, "#ffffff", 0.78, 18); body.ball(0, 0.052, H - 0.005, 0.212, skin, 0.94); }
  else { body.ball(0, -0.03, H + 0.045, 0.25, hair, 0.94, true); body.ball(0, -0.075, H, 0.225, hair, 1); for (const s of [-1, 1]) body.ball(s * 0.16, 0.115, H + 0.13, 0.085, hair, 0.75);
    if (v === 0 || v === 6) for (const s of [-1, 0, 1]) body.ball(s * 0.13, -0.13, H - 0.24, 0.115, hair, 1.7); if (v === 1) { body.ball(0, -0.13, H + 0.27, 0.1, hair); body.can(0, -0.115, H + 0.18, 0.07, 0.03, GOLD, 1, 10); } if (v === 3) { body.ball(0, -0.29, H + 0.06, 0.09, hair); body.ball(0, -0.33, H - 0.13, 0.085, hair, 1.9); dress.ball(0, -0.01, H + 0.075, 0.262, "#ffffff", 0.78, true); dress.box(-0.14, 0.17, H + 0.09, 0.28, 0.18, 0.035, "#ffffff", 0.015); } if (v === 7) { body.can(0, -0.01, H + 0.08, 0.262, 0.05, "#d9534a", 1, 16); } }
  // One arm holds something. The other one waves or shows the way.
  const sleeve = staff ? "#ffffff" : skin, y = man ? 0 : 0.01; body.stick([-0.2, 0, 0.98], [-0.29, 0.05, 0.76], 0.052, sleeve, n / 2); body.stick([-0.29, 0.05, 0.76], [-0.17, 0.2, 0.74], 0.045, sleeve, n / 2); body.ball(-0.16, 0.215, 0.74, 0.052, skin);
  if (staff) { body.box(-0.27, 0.215, 0.7, 0.2, 0.02, 0.26, "#ffffff", 0.006); body.box(-0.25, 0.232, 0.84, 0.16, 0.006, 0.08, "#35a5e0", 0); } else if (v !== 7) { body.box(-0.25, 0.17, 0.42, 0.2, 0.1, 0.26, v === 5 ? "#e8352b" : GOLD, 0.02); body.box(-0.2, 0.2, 0.67, 0.1, 0.02, 0.07, "#8a97a3", 0.004); }
  arm.stick([0, 0, 0], [0.05, y, -0.24], 0.052, sleeve, n / 2); arm.stick([0.05, y, -0.24], [0.06, 0.03, -0.42], 0.045, sleeve, n / 2); arm.ball(0.06, 0.035, -0.45, 0.054, skin);
  return { dress, body, arm };
}
/** Everybody in the hall: the crew of each booth, and visitors on the ways. `arm` is how high the free arm is, in turns of the shoulder. */
export function people(list) {
  const out = [], n = list.length; list.forEach((b, i) => {
    const { x, y } = spotOf(i, n), r = random(hash(`${b.id}:crew`)), first = Math.floor(r() * STAFF);
    // Two beside the stage who show the car, one at the counter, and one more on every other booth.
    for (const [k, [u, v, turn, pose]] of [[-2.12, 1.95, -0.35, "show"], [2.2, 1.95, 0.35, "wave"], [3.75, 1, 0.05, "wave"], ...(i % 2 ? [[-3.55, 1.7, -0.1, "show"]] : [[1.35, -1.75, 0.2, "wave"]])].entries()) out.push({ booth: i, v: (first + k * 2 + (k > 2 ? 1 : 0)) % STAFF, x: x + u, y: y + v, z: 0.16, turn, color: b.luxury && k === 2 ? "#33414e" : b.color, pose, walk: 0, phase: r() * 6.28 });
    for (let k = 0; k < 2; k++) { const walk = r() > 0.45 ? 0.7 + r() * 1.3 : 0, side = k ? 1 : -1; out.push({ booth: i, v: STAFF + Math.floor(r() * (PEOPLE - STAFF)), x: x + side * (1.2 + r() * 3), y: y + (walk ? 4.6 + r() * 1.5 : 3.55 + r() * 0.5), z: 0, turn: walk ? 0 : Math.PI + (r() - 0.5) * 1.1 + (side > 0 ? 0.3 : -0.3), color: CLOTH[Math.floor(r() * CLOTH.length)], pose: "hang", walk, phase: r() * 6.28 }); }
  }); return out;
}
/** Where somebody is at a moment, and what the free arm does. */
export function moment(p, t, calm) {
  const s = calm ? 0 : t / 1000 + p.phase; if (p.walk) { const a = s * 0.35, x = p.x + Math.sin(a) * p.walk * 2.2, way = Math.cos(a) > 0 ? 1 : -1; return { x, y: p.y, z: p.z + Math.abs(Math.sin(s * 5)) * 0.035, turn: way * -1.57, lift: Math.sin(s * 5) * 0.5, side: 0 }; }
  const hop = p.pose === "wave" ? Math.abs(Math.sin(s * 2.1)) * 0.02 : 0; return { x: p.x, y: p.y, z: p.z + hop, turn: p.turn + Math.sin(s * 0.8) * 0.1, lift: p.pose === "show" ? 1.25 + Math.sin(s * 1.1) * 0.12 : p.pose === "wave" ? 0.25 : 0.1 + Math.sin(s) * 0.06, side: p.pose === "wave" ? 2.45 + Math.sin(s * 5.2) * 0.32 : p.pose === "show" ? 0.75 : 0.12 };
}
