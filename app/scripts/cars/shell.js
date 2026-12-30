// A car for a browser without a graphics card: the same shape as in build.js with far fewer faces, and the photographs of
// public/cars/flat-*.webp laid over it. pen.js paints it. three.js only works out the shape here, it draws nothing.
import { f1Shell, isF1 } from "../f1/car.js";
import { bodyKits, build, detail, spanOf } from "./build.js";
import { CELL, COLS, discAt, PER, places } from "./cells.js";
import { bodyOf, cars } from "./models.js";
import { kindIn } from "../nascar/body.js";
import { stockSheet } from "../nascar/livery.js";
import { rimIds as rims, tireIds as tires } from "./rims.js";
import slugs from "../../src/components/ui/car-flat.json";   // in the order of the sheets

const sheets = new Map();
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)), pack = (r, g, b) => ((255 << 24) | (Math.min(255, b) << 16) | (Math.min(255, g) << 8) | Math.min(255, r)) >>> 0;
const light = ([x, y, z]) => 0.5 + 0.44 * Math.max(0, (-0.15 * x + y + 0.1 * z) / 1.016) + 0.3 * Math.max(0, (0.35 * x + 0.25 * y + 0.9 * z) / 0.997);
const canvas = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
/** Fetched first, so the pixels may be read, whatever address the file comes from. */
const sheet = (url) => { let s = sheets.get(url); if (!s) { s = fetch(url).then((r) => { if (!r.ok) throw new Error(`${url} did not load`); return r.blob(); }).then(createImageBitmap); s.catch(() => sheets.delete(url)); sheets.set(url, s); } return s; };

// The skin of a car: both sides and the top on the left, the tail, the nose and the wheel on the right.
const SKIN = 512, at = { right: [0, 0, 256, 160], left: [0, 160, 256, 160], top: [0, 320, 256, 160], tail: [256, 0, 256, 192], nose: [256, 192, 256, 128], wheel: [256, 320, 128, 128] };
/** Where a panel lies on the sheet of a livery, as parts of it, see livery-paint.ts. */
const coats = { right: [0, 0, 0.61538462, 0.3], left: [0, 0.3, 0.61538462, 0.3], top: [0, 0.6, 0.61538462, 0.4], nose: [0.61538462, 0, 0.38461538, 0.3], tail: [0.61538462, 0.3, 0.38461538, 0.3] };

/** Stock cars have a sheet of their own, flat-nascar.webp: the four shapes, and then the golden wheel. */
export const flatStock = ["nc-camaro", "nc-mustang", "nc-camry", "nc-ram", "nc-camaro-gold"];
/** Paints the photographs in the color of the car, with its livery, its plate, its rims and its tires. */
async function skinOf({ look, skin, plate, spots }, folder) {
  const own = look.model.startsWith("nc-"), n = own ? flatStock.indexOf(`nc-${kindIn(look.model)}`) : slugs.indexOf(look.model), k = (n % PER) + 1, X = (k % COLS) * CELL[0], Y = Math.floor(k / COLS) * CELL[1], from = await sheet(`${folder}flat-${own ? "nascar" : Math.floor(n / PER) + 1}.webp`), c = canvas(SKIN, SKIN), g = c.getContext("2d", { willReadFrequently: true }), paint = rgb(look.paint), [, , sill, roof, wide] = spanOf(bodyOf(look.model)), gold = look.model.endsWith("-gold") ? 5 : k, WX = (gold % COLS) * CELL[0], WY = Math.floor(gold / COLS) * CELL[1];
  const cut = (w, h, draw) => { const p = canvas(w, h), y = p.getContext("2d", { willReadFrequently: true }); draw(y); return y.getImageData(0, 0, w, h); };
  for (const id of ["right", "left", "top", "tail", "nose"]) {
    const [x, y, w, h] = at[id], [px, py] = places[id === "right" || id === "left" ? "side" : id], base = cut(w, h, (q) => q.drawImage(from, X + px, Y + py, w, h, 0, 0, w, h)), much = cut(w, h, (q) => q.drawImage(from, X + places.mask[0] + px / 2, Y + places.mask[1] + py / 2, w / 2, h / 2, 0, 0, w, h)).data;
    // The left side of a livery begins at the nose.
    const [a, b, u, v] = coats[id], coat = skin && cut(w, h, (q) => { if (id === "left") { q.translate(w, 0); q.scale(-1, 1); } q.drawImage(skin, a * skin.width, b * skin.height, u * skin.width, v * skin.height, 0, 0, w, h); }).data, d = base.data, up = id === "tail" ? 1.16 : 1;
    for (let i = 0; i < d.length; i += 4) { const m = much[i] / 255, o = coat ? coat[i + 3] / 255 : 0; for (let j = 0; j < 3; j++) { const p = coat ? paint[j] * (1 - o) + coat[i + j] * o : paint[j]; d[i + j] = d[i + j] * (1 - m + (m * p * up) / 255); } }
    g.putImageData(base, x, y);
    const spot = plate && spots?.[id]; if (spot) { const [, m, pw, ph] = spot, s = w / (wide * 2), t = h / (roof - sill); g.drawImage(plate, x + w / 2 - (pw * s) / 2, y + (roof - m - ph / 2) * t, pw * s, ph * t); }
  }
  const [x, y, N] = at.wheel, rim = rims.indexOf(look.rim ?? ""), tire = tires.indexOf(look.tires ?? "");
  const discs = tire >= 0 || rim >= 0 ? await sheet(`${folder}flat-wheels.webp`) : null; if (tire >= 0) g.drawImage(discs, ...discAt(rims.length + tire), N, N, x, y, N, N); else g.drawImage(from, WX + places.wheel[0], WY + places.wheel[1], N, N, x, y, N, N);
  if (tire >= 0 || rim >= 0) { g.save(); g.beginPath(); g.arc(x + N / 2, y + N / 2, (N / 2) * 0.83, 0, 7); g.clip(); if (rim >= 0) g.drawImage(discs, ...discAt(rim), N, N, x, y, N, N); else g.drawImage(from, WX + places.wheel[0], WY + places.wheel[1], N, N, x, y, N, N); g.restore(); }
  return g.getImageData(0, 0, SKIN, SKIN);
}
/** The same picture in half the size, again and again: a small car would sparkle otherwise. */
function halves(d) { let q = new Uint32Array(d.data.buffer), n = d.width; const out = [q]; for (let k = 0; k < 3; k++) { const m = n / 2, h = new Uint32Array(m * m); for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) { const a = q[2 * j * n + 2 * i], b = q[2 * j * n + 2 * i + 1], c = q[(2 * j + 1) * n + 2 * i], e = q[(2 * j + 1) * n + 2 * i + 1], f = (s) => (((a >> s) & 255) + ((b >> s) & 255) + ((c >> s) & 255) + ((e >> s) & 255)) >> 2; h[j * m + i] = pack(f(0), f(8), f(16)); } out.push(h); q = h; n = m; } return out; }

/** The parts in the color of this car. */
const wear = (part, paint) => { const color = part.color.slice(); for (const [i, l] of part.coat) color[i] = pack(...paint.map((v) => v * l)); return { ...part, color }; };
/** Collects faces: points, three of them a face, and for each face either places on the skin or one color. */
function heap() {
  const pos = [], idx = [], uv = [], color = [], coat = [];
  return { pos, idx, uv, color, coat, face(a, b, c, at, plain) { idx.push(a, b, c); uv.push(...(at ?? [0, 0, 0, 0, 0, 0])); color.push(at ? 0 : plain); }, /** The next face takes the paint of the car, in this light. */ painted(a, b, c, l) { coat.push([color.length, l]); this.face(a, b, c, null, 1); }, done: () => ({ coat, pos: new Float32Array(pos), idx: new Uint16Array(idx), uv: new Float32Array(uv), color: new Uint32Array(color) }) };
}
const normal = (p, a, b, c) => { const u = [0, 1, 2].map((i) => p[b * 3 + i] - p[a * 3 + i]), v = [0, 1, 2].map((i) => p[c * 3 + i] - p[a * 3 + i]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n); return l < 1e-9 ? null : n.map((q) => q / l); };

/** The body or the cabin, with only some of its rows and columns. */
function hull(to, geometry, c, xs, cols, span) {
  const p = geometry.attributes.position.array, [a, b, sill, roof, wide] = span, clamp = (v) => Math.min(0.995, Math.max(0.005, v));
  const place = (id, x, y, z) => { const [X, Y, W, H] = at[id], h = clamp((roof - y) / (roof - sill)), l = clamp((x - a) / (b - a)), w = clamp((z / wide) * 0.5 + 0.5); return id === "top" ? [X + l * W, Y + w * H] : id === "nose" ? [X + (1 - w) * W, Y + h * H] : id === "tail" ? [X + w * W, Y + h * H] : [X + l * W, Y + h * H]; };
  geometry.userData.grids.forEach((g, k) => {
    const all = Array.from({ length: g.rows }, (_, i) => i), near = (x) => all.reduce((m, i) => (Math.abs(p[(g.start + i * g.cols) * 3] - x) < Math.abs(p[(g.start + m * g.cols) * 3] - x) ? i : m), 0), rows = k ? all : [...new Set([0, g.rows - 1, ...xs.map(near)])].sort((m, n) => m - n), across = [...new Set([...cols, ...cols.map((i) => g.cols - 1 - i)])].sort((m, n) => m - n), base = to.pos.length / 3;
    for (const r of rows) for (const q of across) { const i = (g.start + r * g.cols + q) * 3; to.pos.push(p[i], p[i + 1], p[i + 2]); }
    const n = across.length; for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < n - 1; j++) { const s = base + i * n + j; for (const f of [[s, s + n, s + 1], [s + n, s + n + 1, s + 1]]) { const m = normal(to.pos, ...f); if (!m) continue; const [mx, my, mz] = m.map(Math.abs), id = m[1] > Math.max(mx, mz) ? "top" : mx > mz ? (m[0] > 0 ? "nose" : "tail") : m[2] > 0 ? "right" : "left"; to.face(...f, f.flatMap((v) => place(id, to.pos[v * 3], to.pos[v * 3 + 1], to.pos[v * 3 + 2]))); } }
  });
}
/** Mirrors, wings and the like. Points that lie close together become one, and every face gets one color. */
function small(to, mesh, fine) {
  let size = fine ? 0.036 : 0.09;
  // A thin tube would fall apart that way, so it is bent anew with fewer sides.
  const o = mesh.geometry, { path, radius, closed } = o.parameters ?? {}, thin = o.type === "TubeGeometry" && radius < size; if (thin) size = 0.004;
  mesh.updateMatrix(); const g = (thin ? new o.constructor(path, fine ? 28 : 10, radius * 1.15, fine ? 4 : 3, closed) : o.clone()).applyMatrix4(mesh.matrix), p = g.attributes.position.array, idx = g.index?.array ?? Array.from({ length: p.length / 3 }, (_, i) => i), cells = new Map(), seen = new Set(), { flat, dim = 1 } = mesh.material.userData.flat !== undefined ? mesh.material.userData : { flat: [0.1, 0.105, 0.11] };
  const own = Array.from({ length: p.length / 3 }, (_, i) => { const key = [0, 1, 2].map((k) => Math.round(p[i * 3 + k] / size)).join(); let v = cells.get(key); if (v === undefined) { v = to.pos.length / 3; to.pos.push(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]); cells.set(key, v); } return v; });
  for (let i = 0; i < idx.length; i += 3) { const f = [own[idx[i]], own[idx[i + 1]], own[idx[i + 2]]], key = [...f].sort((a, b) => a - b).join(); if (f[0] === f[1] || f[1] === f[2] || f[0] === f[2] || seen.has(key)) continue; seen.add(key); const m = normal(to.pos, ...f); if (!m) continue; const l = light(m); if (flat) to.face(...f, null, pack(...flat.map((v) => v * (l + 0.3) * 255))); else to.painted(...f, Math.min(1, l * dim)); }
  g.dispose();
}
const steps = (a, b, by) => { const n = Math.max(1, Math.round((b - a) / by)); return Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n); };

const made = new Map();
/** @param {{ look: { model: string; paint: string; rim?: string; body?: string; tires?: string; lift: number; neon?: string }; driven?: boolean; small?: boolean; skin?: HTMLCanvasElement | null; plate?: HTMLCanvasElement | null; spots?: Record<string, number[]> }} car
 * @param {string} folder Where the pictures of the cars are. */
export async function makeShell(car, folder) {
  if (isF1(car.look.model)) return f1Shell(car.look.model, car.driven, car.small ? 512 : 1024);
  const { look } = car, stock = look.model.startsWith("nc-"), id = stock || cars[look.model] ? look.model : slugs[0], c = bodyOf(id), paint = rgb(look.paint), key = `${stock ? kindIn(id) : id} ${look.body}`, skin = halves(await skinOf({ ...car, ...(stock && { skin: stockSheet(id, 1) }), look: { ...look, model: id } }, folder));
  let shape = made.get(key); if (!shape) {
    const was = detail.value; detail.value = 16; const g = build(c); detail.value = was; const span = spanOf(c), [a, b] = c.ends, arch = c.wheelR + 0.042, low = g.userData.chassis, [body, cabin] = g.children, kit = bodyKits(c)[look.body ?? ""], bed = c.bed ? c.bed.flatMap((v) => [v - 0.001, v + 0.001]) : [];
    const make = (fine) => {
      const to = heap(), arcs = c.wheels.flatMap((w) => (fine ? [-1.06, -1, -0.92, -0.7, -0.38, 0, 0.38, 0.7, 0.92, 1, 1.06] : [-1.04, -0.9, -0.5, 0.5, 0.9, 1.04]).map((t) => w + arch * t)), round = (fine ? [0.004, 0.02, 0.06, 0.14] : [0.02, 0.14]).flatMap((d) => [a + d, b - d]), k = c.cabin.roof;
      hull(to, body.geometry, c, [...steps(a + 0.2, b - 0.2, fine ? 0.13 : 0.4), ...arcs, ...round, ...bed], [...(fine ? [0, 12, 23, 34, 37, 40, 44] : [0, 20, 34, 39, 44]), ...(c.bed ? [45, 46] : []), ...(fine ? [58, 74] : [74])], span);
      hull(to, cabin.geometry, c, steps(k[0][0], k.at(-1)[0], fine ? 0.07 : 0.17), fine ? [0, 7, 14, 20, 23, 26, 30, 37, 44] : [0, 10, 20, 26, 30, 44], span);
      const extra = [...g.children.filter((m) => m !== body && m !== cabin && !low.includes(m)), ...(kit?.children ?? [])]; for (const m of extra) small(to, m, fine);
      // What is behind the wheels: a dark block, a little smaller than the car.
      { const o = to.pos.length / 3, x0 = a + 0.15, x1 = b - 0.15, y0 = c.sill + 0.03, y1 = c.sill + (c.bed ? 0.31 : 0.53), z = c.half - c.tire - 0.02, dark = pack(13, 14, 15); for (const x of [x0, x1]) for (const y of [y0, y1]) for (const s of [-z, z]) to.pos.push(x, y, s); for (const [m, n, p, q] of [[0, 1, 3, 2], [5, 4, 6, 7], [4, 0, 2, 6], [1, 5, 7, 3]]) { to.face(o + m, o + n, o + p, null, dark); to.face(o + m, o + p, o + q, null, dark); } }
      return to.done();
    };
    // One wheel, seen from its outer side, around its own middle.
    const wheel = (n) => { const to = heap(), h = c.tire / 2, R = c.wheelR, [X, Y, N] = at.wheel; to.pos.push(0, 0, h - 0.02); for (let i = 0; i < n; i++) { const w = (i / n) * Math.PI * 2, x = Math.cos(w), y = Math.sin(w); to.pos.push(x * R * 0.955, y * R * 0.955, h, x * R, y * R, h - 0.04, x * R, y * R, -h); } const uv = (v) => [X + (0.5 + (to.pos[v * 3] / R) * 0.5) * N, Y + (0.5 - (to.pos[v * 3 + 1] / R) * 0.5) * N];
      for (let i = 0; i < n; i++) { const s = 1 + i * 3, t = 1 + ((i + 1) % n) * 3, l = 26 + (i % 2) * 7; to.face(0, s, t, [...uv(0), ...uv(s), ...uv(t)]); to.face(s, s + 1, t + 1, [...uv(s), ...uv(s + 1), ...uv(t + 1)]); to.face(s, t + 1, t, [...uv(s), ...uv(t + 1), ...uv(t)]); to.face(s + 1, s + 2, t + 2, null, pack(l, l + 2, l + 4)); to.face(s + 1, t + 2, t + 1, null, pack(l, l + 2, l + 4)); to.face(1 + 2, t + 2, s + 2, null, pack(18, 19, 21)); } return to.done(); };
    shape = { near: make(true), far: make(false), wheel: wheel(20), disc: wheel(10), ends: c.ends, half: c.half, wheels: c.wheels, R: c.wheelR, out: c.half + c.flare - c.tire / 2 - c.tuck, roof: span[3] }; made.set(key, shape); g.traverse((m) => m.geometry?.dispose());
  }
  return { ...shape, near: wear(shape.near, paint), far: wear(shape.far, paint), skin, wide: SKIN, lift: look.lift ?? 0, neon: look.neon };
}
