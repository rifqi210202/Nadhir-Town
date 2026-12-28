// The engines of the bench in 3D: five blocks and the eleven parts that go on them, all made of numbers. One unit is about 25 cm.
// The crankshaft lies along x and turns around y = z = 0, the pulleys are at +x. A row of cylinders leans by its angle: 0 stands up, 90 lies towards +z.
// The side of the block is cut open like an engine in a museum, so the crankshaft and the rods can be seen moving.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const rad = THREE.MathUtils.degToRad, V = (x, y, z) => new THREE.Vector3(x, y, z);
/** `phase` is where the pin of each pair stands on the crankshaft, in degrees. `lid` colors the valve covers. */
export const specs = {
  i4: { rows: [0], phase: [0, 180, 180, 0], lid: "#e23a2a", block: "#8e98a3" },
  b4: { rows: [-90, 90], phase: [0, 180], apart: true, lid: "#1f78d8", block: "#a2abb4" },
  v6: { rows: [-32, 32], phase: [0, 120, 240], lid: "#f2b21a", block: "#8e98a3" },
  v8: { rows: [-45, 45], phase: [0, 90, 270, 180], lid: "#2f3a46", block: "#e06a1f", chrome: true },
  v12: { rows: [-32, 32], phase: [0, 120, 240, 240, 120, 0], lid: "#d8182a", block: "#a2abb4" },
};
const STEP = 0.46, BORE = 0.165, THROW = 0.14, ROD = 0.5, FOOT = 0.3, DECK = 0.8, HEAD = 0.27;

const cache = new Map();
/** Shared by all engines, so nothing is made twice. `clear()` in live.js gives the memory back. */
const make = (key, f) => { if (!cache.has(key)) cache.set(key, f()); return cache.get(key); };
export function clear() { for (const m of cache.values()) m.dispose(); cache.clear(); }
const metal = (color, roughness = 0.36, metalness = 0.75) => make(`m${color}${roughness}${metalness}`, () => new THREE.MeshStandardMaterial({ color, roughness, metalness }));
const paint = (color) => make(`p${color}`, () => new THREE.MeshPhysicalMaterial({ color, roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.12 }));
const plain = (color, roughness = 0.75) => make(`f${color}${roughness}`, () => new THREE.MeshStandardMaterial({ color, roughness }));
const steel = () => metal("#c9d2da", 0.26, 0.9), alu = () => metal("#c3cad1", 0.48, 0.55), dark = () => metal("#3a444e", 0.5, 0.5), rubber = () => plain("#1c2126", 0.85), chrome = () => metal("#eef3f7", 0.12, 1), brass = () => metal("#d9a441", 0.32, 0.85), cut = () => plain("#d8342a", 0.6);

const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
const box = (w, h, d, m, x = 0, y = 0, z = 0, r = 0.03) => mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), m, x, y, z);
/** A round bar along x, y or z. */
const rod = (axis, r, long, m, x = 0, y = 0, z = 0, sides = 28, r2 = r) => { const g = new THREE.CylinderGeometry(r, r2, long, sides); if (axis === "x") g.rotateZ(-Math.PI / 2); if (axis === "z") g.rotateX(Math.PI / 2); return mesh(g, m, x, y, z); };
const pipe = (pts, r, m, n = 28) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, "centripetal"), n, r, 12), m);
const between = (a, b, r, m) => { const o = rod("y", r, a.distanceTo(b), m, 0, 0, 0, 14); o.position.copy(a).add(b).multiplyScalar(0.5); o.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); return o; };
const put = (g, ...list) => { for (const x of list.flat(9)) if (x) g.add(x); return g; }, group = (...list) => put(new THREE.Group(), ...list);
/** A flat shape in the y-z plane, thick along x. Points are [z, y]. */
const plate = (shape, thick, m, x) => { const g = new THREE.ExtrudeGeometry(shape, { depth: thick, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 28 }); g.rotateY(Math.PI / 2); g.scale(1, 1, -1); const i = g.index; if (i) throw new Error("index"); const p = g.attributes.position.array, n = g.attributes.normal.array; for (let k = 0; k < p.length; k += 9) for (let j = 0; j < 3; j++) { [p[k + 3 + j], p[k + 6 + j]] = [p[k + 6 + j], p[k + 3 + j]]; [n[k + 3 + j], n[k + 6 + j]] = [n[k + 6 + j], n[k + 3 + j]]; } return mesh(g, m, x - thick / 2, 0, 0); };
const circle = (r, x = 0, y = 0) => { const p = new THREE.Path(); p.absarc(x, y, r, 0, Math.PI * 2, true); return p; };
const gear = (r, teeth, wide, m, x) => { const s = new THREE.Shape(); for (let i = 0; i < teeth * 4; i++) { const a = (i / (teeth * 4)) * Math.PI * 2, k = i % 4 < 2 ? r : r * 0.88; if (i) s.lineTo(Math.cos(a) * k, Math.sin(a) * k); else s.moveTo(k, 0); } s.closePath(); for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; s.holes.push(circle(r * 0.17, Math.cos(a) * r * 0.52, Math.sin(a) * r * 0.52)); } return plate(s, wide, m, x); };

/** All cylinders with their place along the crankshaft and their pin on it. */
function layout(id) {
  const c = specs[id], n = c.phase.length, step = c.apart ? STEP * 1.24 : STEP, mid = (n - 1) / 2, list = [];
  c.rows.forEach((lean, row) => c.phase.forEach((phase, i) => { const side = c.rows.length === 1 ? 0 : row ? 1 : -1; list.push({ row, lean, i, x: (mid - i) * step + side * (c.apart ? step * 0.24 : 0.055), phase: phase + (c.apart && row ? 180 : 0), pair: i, side }); }));
  return { ...c, n, step, long: n * step + (c.apart ? 0.26 : 0.12), list };
}
/** From a row of cylinders to the engine: x along it, `up` out of the crankshaft, `out` across, to the side of the exhaust. */
const lay = (lean) => { const a = rad(lean), s = lean < 0 ? -1 : 1; return { s, at: (x, up, out) => V(x, up * Math.cos(a) - out * s * Math.sin(a), up * Math.sin(a) + out * s * Math.cos(a)), group: (...l) => { const g = group(...l); g.rotation.x = a; if (s < 0) g.children.forEach((o) => { o.position.z *= -1; }); return g; } }; };

/** Everything of one engine. `parts` hold groups by id, `from` says where each one flies in from, `spin(angle)` turns the crankshaft. */
export function buildEngine(id) {
  const c = layout(id), L = c.long, half = L / 2, front = half + 0.13, rows = c.rows.map(lay), V2 = c.rows.length > 1, flat = !!c.apart, spin = [], parts = {}, from = {};

  /* The block: a row of real holes for every bank, on a crankcase that is open in front. */
  const iron = c.chrome ? paint(c.block) : metal(c.block, 0.55, 0.45), body = group();
  c.rows.forEach((lean, r) => { const own = c.list.filter((k) => k.row === r), w = 0.235, s = new THREE.Shape(); s.moveTo(-half, -w); s.lineTo(half, -w); s.lineTo(half, w); s.lineTo(-half, w); s.closePath(); for (const k of own) s.holes.push(circle(BORE, k.x, 0));
    const g = new THREE.ExtrudeGeometry(s, { depth: DECK - FOOT, bevelEnabled: true, bevelSize: 0.014, bevelThickness: 0.014, bevelSegments: 2, curveSegments: 36 }); g.rotateX(-Math.PI / 2); const bank = group(mesh(g, iron, 0, FOOT, 0));
    for (const k of own) { const ring = mesh(new THREE.TorusGeometry(BORE + 0.008, 0.012, 10, 40).rotateX(Math.PI / 2), steel(), k.x, DECK + 0.012, 0); put(bank, ring); }
    for (const x of [-half + 0.06, ...own.slice(1).map((k) => k.x + c.step / 2), half - 0.06]) for (const z of [-0.2, 0.2]) put(bank, rod("y", 0.018, 0.012, dark(), x, DECK + 0.014, z, 14));
    for (let i = 0; i < 4; i++) for (const z of [-1, 1]) put(bank, box(L * 0.94, 0.028, 0.02, iron, 0, FOOT + 0.1 + i * 0.1, z * (w + 0.018), 0.008));
    bank.rotation.x = rad(lean); put(body, bank); });
  // Walls across, with a hole for the crankshaft. The red edges show where the block was cut open.
  const wall = (x, thick, m, edge) => { const s = new THREE.Shape(), w = flat ? 0.34 : 0.33, top = flat ? 0.24 : 0.32; s.moveTo(-w, -0.3); s.lineTo(w, -0.3); s.lineTo(w, top * 0.5); s.lineTo(w * 0.72, top); s.lineTo(-w * 0.72, top); s.lineTo(-w, top * 0.5); s.closePath(); s.holes.push(circle(0.085)); return [plate(s, thick, m, x), edge && mesh(new THREE.TorusGeometry(0.092, 0.014, 10, 32).rotateY(Math.PI / 2), brass(), x + thick / 2 + 0.012, 0, 0)]; };
  put(body, wall(half - 0.03, 0.06, iron, true), wall(-half + 0.03, 0.06, iron, false)); for (let i = 1; i < c.n; i++) put(body, wall((c.n / 2 - i) * c.step, 0.035, iron, false));
  if (flat) put(body, box(L, 0.05, 0.6, iron, 0, -0.285, 0, 0.02), [-1, 1].map((s) => box(L * 0.98, 0.03, 0.03, cut(), 0, 0.245, s * 0.235, 0.01)));
  else put(body, box(L, 0.56, 0.05, iron, 0, -0.01, -0.33, 0.02), box(L, 0.035, 0.05, cut(), 0, -0.288, 0.32, 0.01), box(L, 0.03, 0.05, cut(), 0, 0.3, 0.27, 0.01));
  if (V2 && !flat) put(body, box(L * 0.98, 0.1, 0.42 + (c.rows[1] > 40 ? 0.14 : 0), iron, 0, 0.4, 0, 0.03));
  put(body, [-1, 1].flatMap((sx) => [-1, 1].map((s) => box(0.16, 0.07, 0.16, dark(), sx * (half - 0.16), -0.24, s * 0.4, 0.02))));

  /* Crankshaft: pins, webs with a weight, the wheel at the back and a gear in front. */
  const pins = []; for (const k of c.list) if (flat || !k.row) pins.push(k); const shaft = group(rod("x", 0.07, L + 0.24, steel(), 0.02));
  for (const k of pins) { const a = rad(k.phase), y = Math.cos(a) * THROW, z = Math.sin(a) * THROW, wide = V2 && !flat ? 0.24 : flat ? 0.13 : 0.2, x = flat ? k.x : k.x + (V2 ? 0.055 : 0); put(shaft, rod("x", 0.062, wide, chrome(), x, y, z)); for (const s of [-1, 1]) { const web = group(box(0.05, 0.3, 0.13, metal("#aab4be", 0.3, 0.85), 0, 0.02, 0, 0.02), (() => { const w = mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.05, 28, 1, false, Math.PI * 0.5, Math.PI).rotateZ(-Math.PI / 2), metal("#aab4be", 0.3, 0.85), 0, -0.05, 0); return w; })()); web.children[0].position.y = 0.07; web.position.x = x + s * (wide / 2 + 0.02); web.rotation.x = a; put(shaft, web); } }
  const wheel = group(rod("x", 0.4, 0.07, metal("#8d97a1", 0.35, 0.85), 0, 0, 0, 56), rod("x", 0.3, 0.09, dark(), -0.01, 0, 0, 48), rod("x", 0.1, 0.12, steel(), -0.02), Array.from({ length: 6 }, (_, i) => rod("x", 0.02, 0.11, chrome(), -0.015, Math.cos((i * Math.PI) / 3) * 0.17, Math.sin((i * Math.PI) / 3) * 0.17, 12)), gear(0.425, 56, 0.035, steel(), 0.02)); wheel.position.x = -half - 0.13;
  put(shaft, wheel, gear(0.1, 16, 0.1, steel(), front)); parts.crank = group(shaft); from.crank = flat ? V(0, 1.3, 0) : V(0, -0.1, 1.5); spin.push((a) => { shaft.rotation.x = a; });

  /* Pistons and rods. Their place follows from the angle, like in a real engine. */
  const all = c.list.map((k) => { const top = group(rod("y", BORE - 0.006, 0.15, metal("#d3dae0", 0.3, 0.7), 0, 0.03, 0, 40), [0.065, 0.035].map((y) => rod("y", BORE - 0.002, 0.012, dark(), 0, y, 0, 40)), rod("y", BORE * 0.55, 0.01, metal("#aab3bc", 0.5, 0.6), 0, 0.108, 0, 28)), bar = group(box(0.045, 1, 0.075, metal("#b6c0c9", 0.35, 0.8), 0, 0.5, 0, 0.015)), big = group(mesh(new THREE.TorusGeometry(0.078, 0.026, 12, 28).rotateY(Math.PI / 2), metal("#b6c0c9", 0.35, 0.8))); return { ...k, a: rad(k.lean), top, bar, big, g: group(top, bar, big) }; });
  parts.pistons = group(all.map((k) => k.g)); from.pistons = null;
  spin.push((turn) => { for (const k of all) { const t = turn + rad(k.phase), y = Math.cos(t) * THROW, z = Math.sin(t) * THROW, u = [Math.cos(k.a), Math.sin(k.a)], along = y * u[0] + z * u[1], across = -y * u[1] + z * u[0], reach = along + Math.sqrt(ROD * ROD - across * across);
    k.top.position.set(k.x, u[0] * reach, u[1] * reach); k.top.rotation.x = k.a; k.big.position.set(k.x, y, z); k.bar.position.set(k.x, y, z); k.bar.scale.y = ROD; k.bar.rotation.x = Math.atan2(u[1] * reach - z, u[0] * reach - y); } });

  /* Oil pan. */
  { const s = new THREE.Shape(); if (flat) { s.moveTo(-0.3, -0.31); s.lineTo(0.3, -0.31); s.lineTo(0.22, -0.5); s.lineTo(-0.22, -0.5); } else { s.moveTo(-0.34, -0.31); s.lineTo(0.34, -0.31); s.lineTo(0.28, -0.6); s.lineTo(-0.28, -0.6); } s.closePath(); const m = c.chrome ? chrome() : paint("#27313b"); parts.pan = group(plate(s, L * 0.96, m, 0), box(L * 1.01, 0.03, flat ? 0.66 : 0.76, m, 0, -0.318, 0, 0.01), rod("y", 0.035, 0.05, brass(), -half * 0.5, flat ? -0.52 : -0.62, 0, 6)); from.pan = V(0, -1, 0.5); }

  /* One of everything for each row of cylinders. In a row, z points to the exhaust. */
  const each = (f) => group(rows.map((r, i) => { const g = r.group(f(c.list.filter((k) => k.row === i), i, r)); return g; })), out = (d) => (flat ? null : V(0, d, 0));
  parts.head = each((own) => { const y = DECK + 0.03; return [box(L, 0.022, 0.5, brass(), 0, y - 0.004, 0, 0.006), box(L, HEAD, 0.48, alu(), 0, y + HEAD / 2 + 0.005, 0, 0.03), [0.32, 0.6].map((k) => box(L * 0.98, 0.02, 0.5, alu(), 0, y + HEAD * k, 0, 0.008)), own.map((k) => [rod("z", 0.07, 0.04, dark(), k.x, y + 0.14, 0.24, 24), rod("z", 0.055, 0.045, plain("#0d1114"), k.x, y + 0.14, 0.243, 24), rod("y", 0.045, 0.02, dark(), k.x, y + HEAD + 0.008, 0, 20)]), [-half + 0.06, ...own.slice(1).map((k) => k.x + c.step / 2), half - 0.06].flatMap((x) => [-0.185, 0.185].map((z) => rod("y", 0.026, 0.035, chrome(), x, y + HEAD + 0.02, z, 6)))]; }); from.head = out(1.3);

  const CAM = DECK + HEAD + 0.115, turning = [], wheelAt = [];
  parts.cams = each((own, i, r) => [-0.11, 0.11].map((z, j) => { const g = group(rod("x", 0.032, L + 0.2, steel(), 0.06), own.map((k, q) => [-0.07, 0.07].map((d) => { const lobe = rod("x", 0.05, 0.05, chrome(), k.x + d, 0, 0, 24); lobe.geometry.scale(1, 1.45, 1); lobe.geometry.translate(0, 0.018, 0); lobe.rotation.x = q * 2.1 + j; return lobe; })), gear(0.135, 24, 0.09, metal(j ? "#d9a441" : "#c9d2da", 0.3, 0.85), front)); g.position.set(0, CAM, z); turning.push(g); wheelAt.push(r.at(front, CAM, z)); return [g, [-half + 0.05, half - 0.05].map((x) => box(0.05, 0.07, 0.1, alu(), x, CAM - 0.03, z, 0.012))]; })); from.cams = out(1.1);
  spin.push((a) => { for (const g of turning) g.rotation.x = a / 2; });

  /* The belt goes around the gears the shortest way, which is the hull of the circles. */
  { const pts = [[0, 0, 0.108], ...wheelAt.map((p) => [p.z, p.y, 0.143])].flatMap(([z, y, r]) => Array.from({ length: 40 }, (_, i) => [z + Math.cos((i / 20) * Math.PI) * r, y + Math.sin((i / 20) * Math.PI) * r])).sort((a, b) => a[0] - b[0] || a[1] - b[1]), turn = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), side = (l) => { const h = []; for (const p of l) { while (h.length > 1 && turn(h.at(-2), h.at(-1), p) <= 0) h.pop(); h.push(p); } h.pop(); return h; }, hull = [...side(pts), ...side([...pts].reverse())];
    const ring = (d) => hull.map((p, i) => { const a = hull[(i + hull.length - 1) % hull.length], b = hull[(i + 1) % hull.length], x = b[0] - a[0], y = b[1] - a[1], q = Math.hypot(x, y) || 1; return new THREE.Vector2(p[0] + (y / q) * d, p[1] - (x / q) * d); }), s = new THREE.Shape(ring(0.026)); s.holes.push(new THREE.Path(ring(0)));
    const track = [0]; hull.forEach((p, i) => { const q = hull[(i + 1) % hull.length]; track.push(track[i] + Math.hypot(q[0] - p[0], q[1] - p[1])); }); const total = track.at(-1), count = Math.round(total / 0.075), marks = Array.from({ length: count }, (_, i) => box(0.075, 0.014, 0.034, i % 6 ? plain("#39424b") : plain("#ffd23f"), 0, 0, 0, 0.005));
    parts.belt = group(plate(s, 0.085, rubber(), front), marks); spin.push((a) => marks.forEach((m, i) => { const d = ((((i / count) * total + a * 0.1) % total) + total) % total; let k = 0; while (track[k + 1] < d) k++; const p = hull[k], q = hull[(k + 1) % hull.length], f = (d - track[k]) / (track[k + 1] - track[k] || 1), nx = q[1] - p[1], ny = p[0] - q[0], w = Math.hypot(nx, ny) || 1; m.position.set(front, p[1] + (q[1] - p[1]) * f + (ny / w) * 0.04, p[0] + (q[0] - p[0]) * f + (nx / w) * 0.04); m.rotation.x = Math.atan2(nx, ny); })); from.belt = V(1.2, 0, 0); }

  const LID = DECK + HEAD + 0.05;
  parts.plugs = each((own) => own.map((k) => [rod("y", 0.03, 0.2, plain("#f4f1e8", 0.4), k.x, LID + 0.12, 0, 16), rod("y", 0.042, 0.05, steel(), k.x, LID + 0.02, 0, 6), rod("y", 0.045, 0.15, c.chrome ? plain("#ffb01f", 0.5) : paint("#e23a2a"), k.x, LID + 0.29, 0, 18, 0.05), rod("y", 0.055, 0.035, rubber(), k.x, LID + 0.375, 0, 18)])); from.plugs = out(1);
  parts.cover = each((own) => { const m = c.chrome ? chrome() : paint(c.lid), y = LID + 0.15; return [box(L * 0.99, 0.03, 0.48, m, 0, LID + 0.012, 0, 0.012), box(L * 0.97, 0.26, 0.42, m, 0, y - 0.01, 0, 0.07), [-0.165, -0.115, 0.115, 0.165].map((z) => box(L * 0.84, 0.03, 0.018, c.chrome ? paint("#e06a1f") : metal("#f0d9d6", 0.3, 0.4), 0, y + 0.125, z, 0.006)), own.map((k) => mesh(new THREE.TorusGeometry(0.056, 0.014, 10, 24).rotateX(Math.PI / 2), dark(), k.x, y + 0.122, 0)), rod("y", 0.055, 0.06, dark(), half * 0.72, y + 0.15, -0.14, 20)]; }); from.cover = out(1.1);

  /* Air in: a box over the engine, or beside it when the cylinders stand up. Exhaust: a bent pipe from every cylinder into one. */
  { const P = (k) => rows[k.row].at(k.x, DECK + 0.17, -0.24), Q = (k, d) => rows[k.row].at(k.x, DECK + 0.17, -0.24 - d), m = c.chrome ? chrome() : metal("#d5dbe1", 0.3, 0.7);
    const high = flat ? 0.62 : V2 ? Math.max(1.02, rows[1].at(0, DECK + 0.3, -0.24).y + 0.16) : 0.86, z = V2 ? 0 : -0.78;
    const runs = c.list.map((k) => { const s = V2 ? (k.row ? 1 : -1) : 0, end = V(k.x, high, z + s * 0.09); return [pipe(flat ? [P(k), V(k.x, 0.52, s * 0.86), V(k.x, high + 0.02, s * 0.5), end] : V2 ? [P(k), Q(k, 0.07), V(k.x, high - 0.13, s * 0.09), end] : [P(k), Q(k, 0.12), V(k.x, high - 0.02, z + 0.14), end], 0.058, m), mesh(new THREE.TorusGeometry(0.064, 0.016, 10, 24), dark(), P(k).x, P(k).y, P(k).z)]; });
    for (const [i, k] of c.list.entries()) runs[i][1].lookAt(Q(k, 1));
    const tank = V2 ? box(L * 0.92, 0.2, 0.32, c.chrome ? paint("#2f3a46") : paint(c.lid), 0, high + 0.04, 0, 0.07) : rod("x", 0.125, L * 0.96, m, 0, high, z, 36), mouth = c.chrome ? group(rod("y", 0.26, 0.13, chrome(), 0, high + 0.24, 0, 44), rod("y", 0.27, 0.025, paint("#e06a1f"), 0, high + 0.31, 0, 44), rod("y", 0.03, 0.05, chrome(), 0, high + 0.34, 0, 14)) : group(rod("x", 0.1, 0.16, dark(), half * 0.96 + 0.06, high + (V2 ? 0.04 : 0), z, 32), rod("x", 0.078, 0.17, plain("#0d1114"), half * 0.96 + 0.063, high + (V2 ? 0.04 : 0), z, 32));
    parts.intake = group(runs, tank, mouth); from.intake = V2 ? V(0, 1.2, 0) : V(0, 0.5, -1.2);
    const hot = metal(c.chrome ? "#eef3f7" : "#c8a183", 0.24, 0.9), tails = [];
    parts.exhaust = group(rows.map((r, i) => { const own = c.list.filter((k) => k.row === i), s = r.s, zed = flat ? 0.62 : V2 ? Math.abs(r.at(0, DECK + 0.1, 0.5).z) * 0.98 : 0.56, low = flat ? -0.56 : V2 ? 0.02 : 0.2, end = V(-half - 0.42, low, s * zed); tails.push(end);
      return [own.map((k) => { const a = r.at(k.x, DECK + 0.17, 0.22), b = r.at(k.x, DECK + 0.17, 0.4), ring = mesh(new THREE.TorusGeometry(0.066, 0.02, 10, 24), steel(), a.x, a.y, a.z); ring.lookAt(b); return [pipe([a, b, V(k.x - 0.06, low + 0.2, s * (zed + (flat ? 0.2 : 0.1))), V(k.x - 0.2, low, s * zed)], 0.05, hot), ring]; }), pipe([V(own[0].x - 0.12, low, s * zed), V(0, low, s * zed), end], 0.075, hot, 40), rod("x", 0.088, 0.06, chrome(), end.x, low, s * zed, 28), rod("x", 0.06, 0.062, plain("#0d1114"), end.x - 0.003, low, s * zed, 28)]; })); parts.exhaust.userData.tails = tails; from.exhaust = V2 ? V(0, -0.2, 0) : V(0, 0.1, 1.2); }

  /* The fan, on a pulley of its own. */
  { const y = flat ? 0.34 : 0.42, blades = Array.from({ length: 7 }, (_, i) => { const b = group(box(0.022, 0.3, 0.13, paint("#ffc21a"), 0, 0.23, 0, 0.01)); b.children[0].rotation.y = 0.55; b.rotation.x = (i / 7) * Math.PI * 2; return b; }), g = group(rod("x", 0.1, 0.09, dark(), 0, 0, 0, 28), rod("x", 0.05, 0.13, chrome(), 0.02, 0, 0, 20), blades); g.position.set(front + 0.22, y, 0);
    parts.fan = group(g, rod("x", 0.04, 0.24, steel(), front + 0.1, y, 0, 16)); spin.push((a) => { g.rotation.x = a * 0.8; }); from.fan = V(1.3, 0, 0); }

  const turnTo = (a) => spin.forEach((f) => f(a)); turnTo(0.5);
  /** Parts that come in rows go out along their own row. */
  const away = (part, t) => { const g = parts[part], d = from[part], k = t; if (part === "pistons") { all.forEach((p) => { p.g.position.set(0, Math.cos(p.a) * k * 1.1, Math.sin(p.a) * k * 1.1); }); return; } if (d) { g.position.copy(d).multiplyScalar(k); return; } g.children.forEach((o, i) => { o.position.set(0, Math.cos(rad(c.rows[i])) * k * 1.1, Math.sin(rad(c.rows[i])) * k * 1.1); }); };
  return { body, parts, turnTo, away, half, reach: Math.max(half + 0.62, flat ? 1.5 : 1.15), low: flat ? -0.62 : -0.68, tails: parts.exhaust.userData.tails };
}

/** The things in the box that do not belong there. */
export function stray(id) {
  if (id === "duck") return group(mesh(new THREE.SphereGeometry(0.34, 36, 24).scale(1.2, 0.8, 0.95), plain("#ffd21f", 0.35), 0, 0, 0), mesh(new THREE.SphereGeometry(0.22, 32, 24), plain("#ffd21f", 0.35), 0.26, 0.36, 0), mesh(new THREE.ConeGeometry(0.09, 0.2, 24).rotateZ(-Math.PI / 2).scale(1, 0.6, 1.2), plain("#ff7a1a", 0.4), 0.53, 0.33, 0), [-1, 1].map((s) => [mesh(new THREE.SphereGeometry(0.034, 16, 12), plain("#14181c", 0.2), 0.41, 0.43, s * 0.12), mesh(new THREE.SphereGeometry(0.2, 24, 16).scale(1.1, 0.6, 0.35), plain("#ffbf0f", 0.4), -0.06, 0.04, s * 0.31)]), mesh(new THREE.ConeGeometry(0.13, 0.3, 20).rotateZ(1), plain("#ffd21f", 0.35), -0.42, 0.16, 0));
  if (id === "donut") { const r = 0.34, g = group(mesh(new THREE.TorusGeometry(r, 0.17, 24, 56).rotateX(Math.PI / 2), plain("#d99a4e", 0.7)), mesh(new THREE.TorusGeometry(r, 0.168, 24, 56).rotateX(Math.PI / 2).scale(1.01, 0.8, 1.01), plain("#ff7fb0", 0.25), 0, 0.055, 0)), colors = ["#ffffff", "#ffd23f", "#3aa0f0", "#58c04a"]; for (let i = 0; i < 26; i++) { const a = i * 2.4, k = r + Math.sin(i * 5.1) * 0.085, b = rod("x", 0.012, 0.065, plain(colors[i % 4], 0.4), Math.cos(a) * k, 0.18 - Math.abs(k - r) * 0.35, Math.sin(a) * k, 8); b.rotation.y = i; g.add(b); } return g; }
  const wall = mesh(new THREE.LatheGeometry([[0, -0.3], [0.26, -0.3], [0.29, -0.26], [0.29, 0.3], [0.26, 0.32], [0.25, 0.3], [0.25, 0.2], [0, 0.2]].map(([x, y]) => new THREE.Vector2(x, y)), 48), make("mug", () => new THREE.MeshPhysicalMaterial({ color: "#2f8fe6", roughness: 0.25, clearcoat: 1, side: THREE.DoubleSide }))); return group(wall, rod("y", 0.248, 0.01, plain("#4a2a16", 0.2), 0, 0.23, 0, 40), mesh(new THREE.TorusGeometry(0.16, 0.042, 16, 36), make("mug"), 0.32, 0, 0), rod("y", 0.293, 0.07, plain("#ffffff", 0.3), 0, 0.02, 0, 48));
}
