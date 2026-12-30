// The eight tracks as things in 3D: road, banking, walls, stands with people, the pits, and what grows around them. live.js and soft.js draw the same.
// Everything is laid out along the line of game/nascar-sim.ts, in metres. In a Bag x runs to the right, y to the viewer and z up.
import { bendAt, boxOf, onLap, RACE, spotAt } from "../../src/game/nascar-sim.ts";
import { Bag, mix, random } from "../city/kit.js";

/** Light and colors of a place. `high` is how steep its bends are. */
export const tones = {
  stadium: { sky: "#7cc8ff", haze: "#c9e9ff", land: "#74cf52", inner: "#86dd5f", road: "#59626d", sun: "#fff3d8", power: 2.3, soft: 1.7, high: 0.32 },
  sunset: { sky: "#ff9e6b", haze: "#ffd2a4", land: "#93b250", inner: "#a7c65a", road: "#5c5a66", sun: "#ffc489", power: 2.4, soft: 1.45, high: 0.26 },
  volcano: { sky: "#ff8d7a", haze: "#f3bfa8", land: "#6d5049", inner: "#7d5d52", road: "#4a474f", sun: "#ffc2a0", power: 2.2, soft: 1.5, high: 0.3 },
  forest: { sky: "#86d4ff", haze: "#d3f0e6", land: "#4f9e47", inner: "#69b957", road: "#58626a", sun: "#fff6df", power: 2.2, soft: 1.6, high: 0.15 },
  vineyard: { sky: "#8fd6ff", haze: "#e6f2d6", land: "#97c958", inner: "#a9d866", road: "#5f666f", sun: "#ffefc9", power: 2.4, soft: 1.55, high: 0 },
  city: { sky: "#8cc4ec", haze: "#d7e4ee", land: "#8d9a94", inner: "#7fc163", road: "#b3b7b9", sun: "#fffaf0", power: 2.1, soft: 1.75, high: 0.28 },
  desert: { sky: "#8fd3f7", haze: "#ffe7bd", land: "#e3b76b", inner: "#efca83", road: "#6a6666", sun: "#fff0cb", power: 2.6, soft: 1.5, high: 0.05 },
  beach: { sky: "#6fd0ff", haze: "#d4f3ff", land: "#f2dfa4", inner: "#8edb68", road: "#5e6873", sun: "#fff8e4", power: 2.4, soft: 1.65, high: 0.14 },
};
const ease = (t) => { const k = Math.min(1, Math.max(0, t)); return k * k * (3 - 2 * k); };
/** How steep the road is here, and which side of it is the low one. */
function slope(loop, s, high) { if (!high) return [0, -1]; const p = onLap(loop, s), run = 26; let best = 0, side = -1; for (const b of loop.bends) for (const at of [p, p - loop.lap, p + loop.lap]) { const k = ease(1 - Math.max(b.from - at, at - b.to, 0) / run); if (k > best) { best = k; side = b.side; } } return [best * high, side]; }
/** A place on the track with its height and how much the car leans there. */
export function poseAt(loop, s, off) { const q = spotAt(loop, s, off), [k, side] = slope(loop, s, tones[loop.track.look].high), low = side < 0 ? off + RACE.half : RACE.half - off, on = Math.min(RACE.half * 2 + 0.6, Math.max(0, low)); return { ...q, y: k * on, lean: low < 0 ? 0 : Math.atan(k) * side }; }

const crowd = ["#e8443a", "#ffc82e", "#1f7ae0", "#ffffff", "#2fae55", "#ff8a1f", "#8a5cf0", "#17b8a6", "#ff6fa8"], skins = ["#f0c49a", "#c98d5e", "#8d5a3a"], PALE = "#eef2f5", GREY = "#c2c9cf";
/** The pieces of a track, each with its middle and its size, so what is far away or behind you is not drawn. @param {import("../../src/game/nascar-sim.ts").Loop} loop @param {string[]} colors of the fifteen cars, yours first */
export function site(loop, colors) {
  const tone = tones[loop.track.look], look = loop.track.look, rnd = random(loop.lap * 7 + 11), parts = [], H = RACE.half, STEP = 5;
  /** Collects faces into pieces of the land, 60 metres wide. */
  const cells = new Map(), cell = (x, y) => { const k = `${Math.floor(x / 60)} ${Math.floor(y / 60)}`; let b = cells.get(k); if (!b) { b = new Bag(); cells.set(k, b); } return b; };
  const P = (s, off, up = 0) => { const q = poseAt(loop, s, off); return [q.x, q.z, q.y + up]; }, UP = [0, 0, 1];
  const span = (from, to, step, f) => { const n = Math.max(1, Math.round((to - from) / step)); for (let i = 0; i < n; i++) f(from + ((to - from) * i) / n, from + ((to - from) * (i + 1)) / n, i); };
  const strip = (from, to, a, b, c, up = 0, step = STEP) => span(from, to, step, (s, e, i) => { const q = P(s, (a + b) / 2); cell(q[0], q[1]).quad(P(s, a, up), P(e, a, up), P(e, b, up), P(s, b, up), UP, typeof c === "function" ? c(i) : c); });
  /** Something that stands along the road and shows its face to it. */
  const fence = (from, to, off, z0, z1, c, step = STEP) => span(from, to, step, (s, e, i) => { const q = spotAt(loop, s, off), k = off > 0 ? 1 : -1, n = [k * Math.sin(q.h), -k * Math.cos(q.h), 0.15], a = P(s, off), b = P(e, off); cell(q.x, q.z).quad([a[0], a[1], a[2] + z0], [b[0], b[1], b[2] + z0], [b[0], b[1], b[2] + z1], [a[0], a[1], a[2] + z1], n, typeof c === "function" ? c(i) : c); });
  const lap = loop.lap, { from, to } = loop.pit, oval = loop.bends.every((b) => b.side < 0), line = loop.line.filter((_, i) => i % 6 === 0), near = (x, y) => { let d = 1e9; for (const q of line) d = Math.min(d, Math.hypot(q.x - x, q.z - y)); return d; };

  // The land, in big tiles, a little below the road. Inside an oval it is a lawn.
  const xs = loop.line.map((q) => q.x), zs = loop.line.map((q) => q.z), x0 = Math.min(...xs) - 170, x1 = Math.max(...xs) + 170, y0 = Math.min(...zs) - 170, y1 = Math.max(...zs) + 170, inside = (x, y) => { let k = false; for (let i = 0, j = line.length - 1; i < line.length; j = i++) if (line[i].z > y !== line[j].z > y && x < ((line[j].x - line[i].x) * (y - line[i].z)) / (line[j].z - line[i].z) + line[i].x) k = !k; return k; };
  const sea = look === "beach" ? y0 + 118 : -1e9; for (let x = x0; x < x1; x += 30) for (let y = y0; y < y1; y += 30) { const c = y < sea ? "#2fb4e8" : inside(x + 15, y + 15) ? tone.inner : tone.land, k = (Math.floor(x / 30) + Math.floor(y / 30)) % 2 ? 0.035 : 0; cell(x + 15, y + 15).flat(x, y, 30, 30, mix(c, "#ffffff", k), -0.06); }

  // The road: worn grooves where everybody drives, lines at its edges, and grass strips cut into it for the eye.
  const road = tone.road, groove = mix(road, "#000000", 0.13), slab = look === "city";
  strip(0, lap, -H, H, (i) => (slab ? mix(road, i % 2 ? "#ffffff" : "#8a9096", 0.1) : i % 9 === 0 ? mix(road, "#ffffff", 0.05) : road)); for (const l of [-1, 1]) strip(0, lap, l * 1.35 + 0.0 - 0.85, l * 1.35 + 0.85, groove, 0.012); strip(0, lap, -H, -H + 0.22, oval ? "#ffd23f" : "#ffffff", 0.03); strip(0, lap, H - 0.24, H, "#ffffff", 0.03);
  if (oval) strip(0, lap, -H - 2.6, -H, mix(road, "#ffffff", 0.08)); else for (const b of loop.bends) for (const k of [-1, 1]) strip(b.from - 4, b.to + 4, k > 0 ? H : -H - 1.1, k > 0 ? H + 1.1 : -H, (i) => (i % 2 ? "#e8343a" : "#ffffff"), 0.035, 2.2);

  // The wall outside, with the fence on it. On a road course it stands further away.
  const W = oval ? H + 0.75 : H + 5.2; if (oval) strip(0, lap, H, W, mix(road, "#ffffff", 0.05)); fence(0, lap, W, 0, 0.95, (i) => (Math.floor(i / 3) % 2 ? "#ffffff" : look === "volcano" ? "#d8452c" : look === "beach" ? "#19a7c9" : "#2f6fd0")); strip(0, lap, W, W + 0.35, PALE, 0.95); fence(0, lap, W + 0.35, 0, 0.95, GREY);
  if (!oval) { fence(0, lap, -W, 0, 0.75, (i) => (Math.floor(i / 2) % 2 ? "#e8343a" : "#ffffff")); strip(0, lap, -W - 0.35, -W, PALE, 0.75); }
  for (const z of [1.7, 2.5, 3.3]) fence(0, lap, W + 0.2, z, z + 0.05, "#aeb9c2", 10); span(0, lap, 10, (s) => { const a = P(s, W + 0.2), b = cell(a[0], a[1]); b.stick([a[0], a[1], a[2] + 0.9], [a[0], a[1], a[2] + 3.5], 0.05, "#8b98a3", 4); });
  // Boards on the wall in the bends.
  for (const b of loop.bends) { const m = (b.from + b.to) / 2, k = b.side < 0 ? W - 0.06 : -W + 0.06; for (let j = -1; j <= 1; j++) fence(m + j * 13 - 5, m + j * 13 + 5, k, 0.12, 0.85, ["#ffd23f", "#e8343a", "#22b573"][j + 1], 5); }

  // The straight: finish line, the grid, the pits with a box for everybody, and the garages behind them.
  for (let j = 0; j < 10; j++) for (let i = 0; i < 3; i++) { const w = (H * 2) / 10, a = -H + j * w, s = -1.2 + i * 0.8; const q = P(s, 0); cell(q[0], q[1]).quad(P(s, a, 0.04), P(s + 0.8, a, 0.04), P(s + 0.8, a + w, 0.04), P(s, a + w, 0.04), UP, (i + j) % 2 ? "#14181f" : "#ffffff"); }
  for (let at = 0; at < RACE.cars; at++) { const s = -(5 + Math.floor(at / 2) * 5.6 + (at % 2) * 1.4) + 1.9, m = at % 2 ? 1.3 : -1.3; strip(s, s + 0.14, m - 1.15, m + 1.15, "#ffffff", 0.032, 1); for (const k of [-1.15, 1.03]) strip(s - 1.1, s, m + k, m + k + 0.12, "#ffffff", 0.032, 2); }
  const pit = mix("#79838c", road, 0.35); strip(from - 12, to + 12, -17, oval ? -H - 2.6 : -H, pit, -0.012); strip(from + 14, to - 14, -7.9, -7.55, PALE, 0.6); fence(from + 14, to - 14, -7.55, 0, 0.6, "#ffffff"); fence(from + 14, to - 14, -7.9, 0, 0.6, "#dfe5ea"); strip(from + 2, to - 2, -8.6, -8.46, "#ffd23f", 0.02); strip(from + 2, to - 2, -12.3, -12.16, "#ffffff", 0.02);
  for (let i = 0; i < RACE.cars; i++) { const s = boxOf(loop, i), c = colors[i], w = (to - from - 25) / (RACE.cars - 1) - 0.9; strip(s - w / 2, s + w / 2, -15.6, -12.45, mix(c, pit, 0.35), 0.015, w); strip(s - w / 2, s - w / 2 + 0.14, -15.6, -12.45, "#ffffff", 0.025, 1); const q = spotAt(loop, s, -16.6), b = cell(q.x, q.z); b.box(q.x - 0.7, q.z - 0.35, 0, 1.4, 0.7, 0.85, c, 0.05); b.box(q.x - 0.62, q.z - 0.28, 0.85, 0.5, 0.5, 0.35, "#3b444c", 0.03); for (const k of [0, 1]) b.can(q.x + 0.9 + k * 0.05, q.z, k * 0.26, 0.34, 0.24, "#22262b", 1, 9); }
  // Under a long roof every team has a door in its color.
  { const a = spotAt(loop, from + 8, -21), e = spotAt(loop, to - 8, -21), wide = e.x - a.x, n = RACE.cars; for (let i = 0; i < n; i++) { const w = wide / n, x = a.x + i * w, b = cell(x + w / 2, a.z); b.box(x, a.z - 5.2, 0, w, 6, 3.3, i % 2 ? "#f6f1e6" : "#e9eef3", 0.04); b.box(x + 0.3, a.z + 0.74, 0, w - 0.6, 0.12, 2.35, mix(colors[i], "#1b1f26", 0.25), 0.02); b.box(x + 0.3, a.z + 0.78, 2.45, w - 0.6, 0.12, 0.42, colors[i], 0.02); b.box(x - 0.05, a.z - 5.5, 3.3, w + 0.1, 7.2, 0.28, "#e8443a", 0.05); b.stick([x + 0.1, a.z + 1.4, 0], [x + 0.1, a.z + 1.4, 3.3], 0.07, "#ffffff", 5); } }

  // Stands with people. The big ones stand at the finish; ovals have one at the other side too.
  const stand = (s0, s1, off, rows, roof, sparse = 0) => { const k = off > 0 ? 1 : -1; span(s0, s1, 12, (s, e, i) => { const q = spotAt(loop, (s + e) / 2, off + k * rows * 0.6), b = cell(q.x, q.z), at = (u, d, z) => { const w = spotAt(loop, u, off + k * d); return [w.x, w.z, z]; }, h = q.h, n = [k * Math.sin(h), -k * Math.cos(h), 0.1], seat = ["#e8443a", "#ffffff", "#2f6fd0", "#ffc82e"][i % 4];
      for (let r = 0; r < rows; r++) { const z = 1.5 + r * 0.72, d = r * 1.15; b.quad(at(s, d, z - 0.72), at(e, d, z - 0.72), at(e, d, z), at(s, d, z), n, GREY); b.quad(at(s, d, z), at(e, d, z), at(e, d + 1.15, z), at(s, d + 1.15, z), UP, mix(seat, "#ffffff", 0.35));
        for (let u = s + 0.5; u < e; u += 1.05) { if (rnd() < 0.12 + sparse) continue; const v = u + rnd() * 0.3, c = crowd[Math.floor(rnd() * crowd.length)], up = rnd() < 0.2 ? 0.22 : 0; b.quad(at(v - 0.26, d + 0.5, z), at(v + 0.26, d + 0.5, z), at(v + 0.2, d + 0.5, z + 0.62 + up), at(v - 0.2, d + 0.5, z + 0.62 + up), n, c); b.quad(at(v - 0.16, d + 0.48, z + 0.6 + up), at(v + 0.16, d + 0.48, z + 0.6 + up), at(v + 0.14, d + 0.48, z + 0.94 + up), at(v - 0.14, d + 0.48, z + 0.94 + up), n, skins[Math.floor(rnd() * 3)]); } }
      const top = 1.5 + (rows - 1) * 0.72, back = rows * 1.15; b.quad(at(s, 0, 0), at(e, 0, 0), at(e, 0, 0.78), at(s, 0, 0.78), n, seat); b.quad(at(s, back, 0), at(e, back, 0), at(e, back, top + 1), at(s, back, top + 1), n, PALE); if (roof) { const z = top + 3.4; b.quad(at(s, 1.4, z + 0.7), at(e, 1.4, z + 0.7), at(e, back + 0.6, z), at(s, back + 0.6, z), UP, i % 2 ? "#ffffff" : "#e8443a"); b.quad(at(s, 1.4, z + 0.3), at(e, 1.4, z + 0.3), at(e, 1.4, z + 0.7), at(s, 1.4, z + 0.7), n, "#ffd23f"); const f = at(s + 0.4, back, 0); b.stick(f, [f[0], f[1], z], 0.14, "#8b98a3", 5); } }); };
  stand(from + 4, to - 4, W + 3.4, look === "stadium" ? 13 : look === "vineyard" ? 6 : 9, true); if (oval) { const m = lap / 2, w = look === "stadium" ? 95 : 48; stand(m - w, m + w, W + 3.4, look === "stadium" ? 9 : 5, look === "stadium", 0.12); } if (look === "stadium" || look === "volcano") for (const b of loop.bends) stand(b.from + 8, b.to - 8, W + 3.4, 5, false, 0.1);

  // The bow over the finish, and the tower that shows who leads.
  { const a = P(0, W + 0.6), e = P(0, -8.4), b = cell(a[0], a[1]); for (const q of [a, e]) b.box(q[0] - 0.35, q[1] - 0.35, 0, 0.7, 0.7, 7.6, "#e8443a", 0.06); const y = Math.min(a[1], e[1]), l = Math.abs(a[1] - e[1]); for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++) b.box(a[0] - 0.3, y + (l * i) / 16, 7.4 + j * 0.45, 0.6, l / 16, 0.45, (i + j) % 2 ? "#14181f" : "#ffffff", 0.004); }
  { const q = spotAt(loop, 34, -31), b = cell(q.x, q.z); b.box(q.x - 1, q.z - 1, 0, 2, 2, 15, "#1c222b", 0.1); for (let i = 0; i < 10; i++) b.box(q.x - 1.08, q.z - 1.08, 13.4 - i * 1.25, 2.16, 2.16, 0.86, i ? colors[(i * 4) % 15] : "#ffd23f", 0.05); b.ball(q.x, q.z, 15.8, 1, "#ffd23f"); }

  // What grows or stands around it.
  const wood = "#8a5a34", low = (b, x, y, z, r, c, h = 1) => { b.can(x, y, z - r * 0.5 * h, r * 0.72, r * 0.62 * h, mix(c, "#0b3a2a", 0.16), 1.36, 7); b.can(x, y, z + r * 0.1 * h, r * 0.98, r * 0.86 * h, c, 0.42, 7); };
  const things = {
    round(b, x, y, k) { b.can(x, y, 0, 0.26 * k, 1.9 * k, wood, 0.7, 6); low(b, x, y, 2.9 * k, 1.7 * k, ["#4fae45", "#66c24e", "#3e9b4a"][Math.floor(k * 7) % 3]); },
    pine(b, x, y, k) { b.can(x, y, 0, 0.28 * k, 1.3 * k, wood, 0.8, 6); for (let i = 0; i < 4; i++) b.can(x, y, (1 + i * 1.35) * k, (2 - i * 0.42) * k, 1.9 * k, mix("#2c7a45", "#7fd07a", i * 0.13), 0.12, 8); },
    palm(b, x, y, k) { const t = [x + 0.7 * k, y, 5 * k]; b.stick([x, y, 0], [x + 0.3 * k, y, 2.6 * k], 0.2 * k, wood, 6); b.stick([x + 0.3 * k, y, 2.6 * k], t, 0.16 * k, wood, 6); for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.283, c = Math.cos(a), s = Math.sin(a), m = [t[0] + c * 1.4 * k, t[1] + s * 1.4 * k, t[2] + 0.35 * k], e = [t[0] + c * 2.6 * k, t[1] + s * 2.6 * k, t[2] - 0.8 * k], w = [-s * 0.45 * k, c * 0.45 * k, 0]; b.tri(t, [m[0] + w[0], m[1] + w[1], m[2]], [m[0] - w[0], m[1] - w[1], m[2]], UP, null, null, "#3fae52"); b.tri([m[0] + w[0], m[1] + w[1], m[2]], [m[0] - w[0], m[1] - w[1], m[2]], e, UP, null, null, "#58c763"); } },
    cactus(b, x, y, k) { b.can(x, y, 0, 0.4 * k, 3.2 * k, "#4d9a55", 0.85, 8); b.stick([x, y, 1.3 * k], [x + 1 * k, y, 1.5 * k], 0.24 * k, "#4d9a55", 6); b.can(x + 1 * k, y, 1.4 * k, 0.24 * k, 1.2 * k, "#5aa862", 0.8, 6); b.stick([x, y, 1.8 * k], [x - 0.8 * k, y, 2 * k], 0.2 * k, "#4d9a55", 6); b.can(x - 0.8 * k, y, 1.9 * k, 0.2 * k, 0.9 * k, "#5aa862", 0.8, 6); },
    mesa(b, x, y, k) { b.can(x, y, -0.1, 7 * k, 3.4 * k, "#c56f3f", 0.84, 9); b.can(x, y, 3.3 * k, 5.6 * k, 2.6 * k, "#d98a52", 0.86, 9); b.can(x, y, 5.9 * k, 4.8 * k, 0.8 * k, "#eaa86d", 0.92, 9); },
    rock(b, x, y, k) { b.can(x, y, -0.1, 1.6 * k, 1.3 * k, "#4f403f", 0.55, 6); if (k > 1.1) b.can(x + 1.5 * k, y + 0.4, -0.1, 0.9 * k, 0.6 * k, "#ff7a2e", 0.3, 6); },
    vine(b, x, y, k) { for (let i = 0; i < 3; i++) { b.box(x - 4, y + i * 2.1 - 2, 0.35, 8, 0.75, 1.15, i % 2 ? "#4c9b3d" : "#5cae48", 0.18); for (let j = 0; j < 4; j++) b.can(x - 3.2 + j * 2.1, y + i * 2.1 - 1.2, 0.55, 0.16, 0.42, "#7a3fa0", 0.4, 5); } if (k > 1.22) { b.box(x + 5.5, y - 2, 0, 5, 4, 3, "#ffe2b0", 0.06); b.hip(x + 5, y - 2.5, 3, 6, 5, 1.8, "#d8643a"); } },
    tower(b, x, y, k) { const h = (9 + rnd() * 26) * k, w = 6 + rnd() * 4, c = ["#7fb4dc", "#e9e4d6", "#f0b27a", "#9aa9ba", "#d97f6a"][Math.floor(rnd() * 5)]; b.box(x - w / 2, y - w / 2, 0, w, w, h, c, 0.12); for (let z = 2; z < h - 1.6; z += 2.4) for (const [a, e, q, r, n] of [[x - w / 2 + 0.6, y + w / 2 + 0.03, w - 1.2, 0, [0, 1, 0]], [x - w / 2 + 0.6, y - w / 2 - 0.03, w - 1.2, 0, [0, -1, 0]], [x - w / 2 - 0.03, y - w / 2 + 0.6, 0, w - 1.2, [-1, 0, 0]], [x + w / 2 + 0.03, y - w / 2 + 0.6, 0, w - 1.2, [1, 0, 0]]]) b.quad([a, e, z], [a + q, e + r, z], [a + q, e + r, z + 1.2], [a, e, z + 1.2], n, "#38556e"); b.box(x - w / 4, y - w / 4, h, w / 2, w / 2, 1.4, "#c9d2da", 0.05); },
    brolly(b, x, y, k) { b.stick([x, y, 0], [x, y, 2.3], 0.05, "#ffffff", 5); b.can(x, y, 2, 1.5, 0.65, crowd[Math.floor(k * 20) % crowd.length], 0.06, 10); b.box(x + 0.7, y - 0.4, 0.1, 1.6, 0.8, 0.2, "#ffffff", 0.05); },
    tent(b, x, y, k) { const c = crowd[Math.floor(k * 30) % crowd.length]; b.box(x - 1.8, y - 1.8, 0, 3.6, 3.6, 1.9, "#ffffff", 0.05); b.hip(x - 2.1, y - 2.1, 1.9, 4.2, 4.2, 1.5, c, 0.05); },
    lights(b, x, y) { b.stick([x, y, 0], [x, y, 17], 0.22, "#8b98a3", 6); b.box(x - 2.2, y - 0.3, 16.6, 4.4, 0.6, 1.8, "#fff8d8", 0.05); },
  };
  const mixes = { stadium: ["round", "round", "round", "tent", "lights"], sunset: ["palm", "round", "round", "tent"], volcano: ["rock", "rock", "rock", "round"], forest: ["pine", "pine", "pine", "pine", "round"], vineyard: ["vine", "vine", "round"], city: ["tower", "tower", "round"], desert: ["cactus", "cactus", "rock", "mesa"], beach: ["palm", "palm", "brolly", "round"] }[look], taken = [];
  const clearOf = (x, y, r) => near(x, y) > (inside(x, y) ? 13 : 29) + r && !(y > -44 && y < 8 && x > spotAt(loop, from).x - 14 && x < spotAt(loop, to).x + 14) && taken.every(([a, b, q]) => Math.hypot(a - x, b - y) > q + r);
  for (let i = 0, n = 0; i < 1400 && n < (look === "forest" ? 230 : look === "city" ? 95 : 150); i++) { const x = x0 + 60 + rnd() * (x1 - x0 - 120), y = y0 + 60 + rnd() * (y1 - y0 - 120), kind = mixes[Math.floor(rnd() * mixes.length)], in1 = inside(x, y), r = { mesa: 8, tower: 5, vine: 6, tent: 3 }[kind] ?? 2; if (y < sea + 6 || (in1 && ["tower", "mesa", "lights", "pine"].includes(kind) && rnd() < 0.75) || !clearOf(x, y, r)) continue; const k = 0.8 + rnd() * 0.65; taken.push([x, y, r]); things[kind](cell(x, y), x, y, in1 && kind === "tower" ? 0.4 : k); n++; }
  // One big thing that you see from everywhere.
  const mid = [(Math.min(...xs) + Math.max(...xs)) / 2, Math.min(...zs)];
  if (look === "volcano") { const [x, y] = [mid[0] + 10, mid[1] - 96], b = new Bag(); b.can(x, y, -1, 62, 46, "#5b4340", 0.2, 22); b.can(x, y, 38, 13.2, 4, "#8d3a2a", 0.86, 22); b.can(x, y, 41.4, 10.4, 0.8, "#ff8a2e", 0.9, 22); for (let i = 0; i < 7; i++) { const a = 0.5 + i * 0.36; b.stick([x + Math.cos(a) * 12, y + Math.sin(a) * 12, 40], [x + Math.cos(a) * (34 + (i % 3) * 9), y + Math.sin(a) * (34 + (i % 3) * 9), 20 - (i % 3) * 7], 0.9, "#ff6a21", 6); } parts.push({ bag: b, x, z: y, r: 75 }); }
  if (look === "beach") { const b = new Bag(), y = y0 + 84; for (const [x, c] of [[mid[0] - 60, "#ffffff"], [mid[0] + 40, "#ffd23f"]]) { b.box(x - 5, y - 1.5, 0, 10, 3, 1.4, "#e8443a", 0.2); b.stick([x, y, 1], [x, y, 14], 0.16, "#ffffff", 5); b.tri([x + 0.3, y, 13.5], [x + 0.3, y, 2.4], [x + 6, y, 2.4], [0, 1, 0.1], null, null, c); b.tri([x - 0.3, y, 12], [x - 0.3, y, 2.4], [x - 4.4, y, 2.4], [0, 1, 0.1], null, null, "#8edbff"); } parts.push({ bag: b, x: mid[0], z: y, r: 70 }); }
  if (look === "stadium") { const b = new Bag(), x = mid[0], y = (Math.min(...zs) + Math.max(...zs)) / 2 - 16; b.can(x, y, -0.02, 26, 0.05, "#2fa9e0", 1, 30); for (let i = 0; i < 40; i++) { const a = (i / 40) * 6.283; b.can(x + Math.cos(a) * 26.5, y + Math.sin(a) * 26.5, 0, 0.7, 0.5, "#f1e2b8", 0.6, 6); } for (let i = 0; i < 5; i++) { b.stick([x - 9 + i * 4.5, y, 0], [x - 9 + i * 4.5, y, 6 + (i % 2) * 3], 0.35, "#c9f1ff", 8); } parts.push({ bag: b, x, z: y, r: 30 }); }
  for (const [k, bag] of cells) { const [i, j] = k.split(" ").map(Number); parts.push({ bag, x: i * 60 + 30, z: j * 60 + 30, r: 48 }); }
  return parts;
}
/** Where a car of the race stands now, and how it is turned. */
export function carAt(loop, race, i) {
  const c = race.cars[i], q = poseAt(loop, c.s, c.off), goal = c.pit === 0 ? (c.lane - (RACE.lanes - 1) / 2) * RACE.lane : c.pit === 3 ? RACE.pitLane : boxOf(loop, i) - (onLap(loop, c.s) > loop.lap / 2 ? onLap(loop, c.s) - loop.lap : onLap(loop, c.s)) < 9 ? RACE.box : RACE.pitLane, aside = Math.max(-1, Math.min(1, (goal - c.off) / 1.4)), { bend, away } = bendAt(loop, c.s);
  return { ...q, h: q.h + (c.pit === 2 ? 0 : aside * 0.1) + (c.push > 0.35 && !away ? bend.side * 0.14 * c.push : 0), steer: (away ? 0 : bend.side * 0.1) + aside * 0.12, up: c.pit === 2 ? 0.16 : 0 };
}
/** How big a car is on the track, next to one in the garage. */
export const SIZE = 1.16;
