// The box of toys the towns are built from: soft shapes, trees, houses, water and light.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

export const dice = (seed) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const mats = new Map();
export const mat = (color, more = {}) => { const key = color + JSON.stringify(more); if (!mats.has(key)) mats.set(key, new THREE.MeshStandardMaterial({ color, roughness: 0.62, ...more })); return mats.get(key); };
export const glow = (color, power = 1.6) => mat(color, { emissive: color, emissiveIntensity: power });
/** Puts a shape in the world. `at` is [x, y, z] and y is where its foot stands. */
export function put(geometry, material, [x, y, z] = [0, 0, 0], { ry = 0, rx = 0, rz = 0, s = 1, shade = true } = {}) {
  const m = new THREE.Mesh(geometry, typeof material === "string" ? mat(material) : material); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); Array.isArray(s) ? m.scale.set(...s) : m.scale.setScalar(s); m.castShadow = shade; m.receiveShadow = true; return m;
}
/** How finely small things are rounded. A live view with hundreds of them sets `coarse` while it builds: a phone would stand still for seconds over corners nobody can see. Pictures never do. */
export const grain = { coarse: false };
/** Builds something with simple corners. @template T @param {() => T} make @returns {T} */
export const simply = (make) => { const was = grain.coarse; grain.coarse = true; try { return make(); } finally { grain.coarse = was; } };
export const box = (w, h, d, c, [x, y, z] = [0, 0, 0], o = {}) => put(new RoundedBoxGeometry(w, h, d, grain.coarse ? ((o.r ?? Math.min(w, h, d) * 0.16) > 0.12 ? 2 : 1) : 3, o.r ?? Math.min(w, h, d) * 0.16), c, [x, y + h / 2, z], o);
export const tube = (top, foot, h, c, [x, y, z] = [0, 0, 0], o = {}) => put(new THREE.CylinderGeometry(top, foot, h, o.sides ?? 28), c, [x, y + h / 2, z], { ...o, ry: o.sides === 4 ? Math.PI / 4 + (o.ry ?? 0) : o.ry ?? 0 });
export const ball = (r, c, at, o = {}) => put((grain.coarse && r < 0.6 ? new THREE.SphereGeometry(r, r < 0.2 ? 12 : 18, r < 0.2 ? 8 : 12) : new THREE.SphereGeometry(r, 28, 20)), c, at, o);
/** Turned on a lathe: pairs of [radius, height]. */
export const spun = (pts, c, at, o = {}) => put(new THREE.LatheGeometry(new THREE.SplineCurve(pts.map(([r, y]) => new THREE.Vector2(r, y))).getPoints(o.steps ?? 40), o.sides ?? 40), typeof c === "string" ? mat(c, { side: THREE.DoubleSide }) : c, at, o);
/** A beam between two points. */
export function beam(a, b, r, c, o = {}) { const p = new THREE.Vector3(...a), q = new THREE.Vector3(...b), m = put(new THREE.CylinderGeometry(r, o.foot ?? r, p.distanceTo(q), 10), c, [0, 0, 0], o); m.position.copy(p).add(q).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p.clone().sub(q).normalize()); return m; }
export const flat = (shape, h, c, at, o = {}) => put(new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 3 }), c, at, o);
export const outline = (pts) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return s; };
/** A group that also takes lists of lists, and skips what is not there. */
class Pile extends THREE.Group { add(...list) { for (const x of list.flat(9)) if (x) super.add(x); return this; } }
export const group = (...list) => new Pile().add(...list);
export const place = (g, x, y, z, { s = 1, ry = 0 } = {}) => { g.position.set(x, y, z); g.scale.setScalar(s); g.rotation.y = ry; return g; };

/** Land with soft bumps. `f(x, z)` is the height. */
export function land(w, d, c, f, { at = [0, 0, 0], n = 120 } = {}) {
  const g = new THREE.PlaneGeometry(w, d, n, n).rotateX(-Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, f(p.getX(i) + at[0], p.getZ(i) + at[2])); g.computeVertexNormals(); return put(g, c, at);
}
/** A road along points on the ground, `f` is the height of the land. */
export function road(pts, width, f = () => 0, { c = "#59636e", edge = "#eef3f7", line = "#ffd23f" } = {}) {
  const curve = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0, z))), N = 160, list = curve.getSpacedPoints(N), ribbon = (from, to, lift, color, dash) => {
    const pos = [], idx = []; list.forEach((p, i) => { const t = curve.getTangentAt(i / N), nx = -t.z, nz = t.x; for (const k of [from, to]) { const x = p.x + nx * k, z = p.z + nz * k; pos.push(x, f(x, z) + lift, z); } if (i < N && (!dash || i % 6 < 3)) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } });
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return put(g, mat(color, { side: THREE.DoubleSide, roughness: 0.85 }), [0, 0, 0], { shade: false }); };
  const h = width / 2; return group(ribbon(-h - 0.16, h + 0.16, 0.03, edge), ribbon(-h, h, 0.05, c), ribbon(-0.06, 0.06, 0.07, line, true));
}
export const water = (c, y = 0, [w, d] = [130, 60], z = -20) => put(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), mat(c, { roughness: 0.25, metalness: 0.05 }), [0, y, z], { shade: false });
/** Little white waves on the water. */
export function waves(r, n, y, [x0, x1], [z0, z1], c = "#ffffff") { const g = new THREE.TorusGeometry(0.42, 0.035, 6, 14, Math.PI * 0.8).rotateX(-Math.PI / 2).rotateY(0.3), m = mat(c, { transparent: true, opacity: 0.75 }); return group(Array.from({ length: n }, () => put(g, m, [x0 + r() * (x1 - x0), y + 0.02, z0 + r() * (z1 - z0)], { shade: false, s: [1, 1, 0.5] }))); }

export function tree(r, k = 1, colors = ["#3f9a35", "#54b344", "#6cc34f"]) { const g = group(tube(0.11, 0.17, 0.9, "#8a5a34"), ball(0.62, colors[0], [0, 1.25, 0]), ball(0.46, colors[1], [0.34, 1.55 + r() * 0.1, 0.16]), ball(0.42, colors[2], [-0.3, 1.62, 0.2]), ball(0.36, colors[2], [0.05, 1.95, 0.05])); g.scale.setScalar(k); return g; }
export function bush(r, k = 1, c = ["#3f9a35", "#5cb84a"]) { const g = group(ball(0.4, c[0], [0, 0.26, 0]), ball(0.32, c[1], [0.36, 0.22, 0.08]), ball(0.3, c[1], [-0.32, 0.2, 0.1])); g.scale.setScalar(k * (0.9 + r() * 0.3)); return g; }
export function palm(r, k = 1) {
  const lean = 0.5 + r() * 0.5, g = group(), n = 9; for (let i = 0; i < n; i++) { const t = i / n; g.add(tube(0.12 - t * 0.04, 0.15 - t * 0.04, 0.42, i % 2 ? "#b07a42" : "#9a6836", [lean * t * t * 1.2, t * 3.3, 0], { rz: -lean * t * 0.55 })); }
  const top = [lean * 1.15, 3.35, 0], leaf = new THREE.Shape(); leaf.moveTo(0, 0); leaf.quadraticCurveTo(0.7, 0.42, 1.75, 0); leaf.quadraticCurveTo(0.7, -0.42, 0, 0);
  for (let i = 0; i < 9; i++) { const l = new THREE.ExtrudeGeometry(leaf, { depth: 0.04, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 1, curveSegments: 14 }).rotateX(-Math.PI / 2), p = l.attributes.position; for (let j = 0; j < p.count; j++) { const x = p.getX(j); p.setY(j, p.getY(j) + 0.42 * Math.sin(Math.min(1, x / 1.2) * 1.6) - 0.34 * x * x - Math.abs(p.getZ(j)) * 0.5); } l.computeVertexNormals(); g.add(put(l, i % 2 ? "#3f9a35" : "#5cb84a", top, { ry: (i / 9) * Math.PI * 2 + r() * 0.3 })); }
  for (const a of [0, 2.1, 4.2]) g.add(ball(0.13, "#7a4a28", [top[0] + Math.cos(a) * 0.17, top[1] - 0.1, Math.sin(a) * 0.17])); g.scale.setScalar(k); return g;
}
export const cloud = (r, k = 1, c = "#ffffff") => { const m = mat(c, { emissive: c, emissiveIntensity: 0.32, roughness: 1 }), g = group([[0, 0, 0.9], [0.95, -0.12, 0.68], [-0.95, -0.14, 0.64], [0.45, 0.4, 0.66], [-0.4, 0.32, 0.6], [1.6, -0.26, 0.42], [-1.55, -0.28, 0.4]].map(([x, y, s]) => ball(s, m, [x, y, (r() - 0.5) * 0.3], { shade: false }))); g.scale.set(k, k * 0.82, k * 0.8); return g; };
export function hut(c, roof, { w = 1.8, h = 1.2, d = 1.4, lit = false } = {}) {
  const pane = lit ? glow("#ffe08a", 1.4) : mat("#cfeefb", { roughness: 0.2 }), g = group(box(w, h, d, c, [0, 0, 0], { r: 0.06 }), box(0.36, 0.72, 0.08, "#7a4a28", [0, 0, d / 2], { r: 0.03 }), [-1, 1].map((k) => [box(0.4, 0.36, 0.08, "#ffffff", [k * w * 0.31, h * 0.42, d / 2], { r: 0.03 }), box(0.28, 0.24, 0.1, pane, [k * w * 0.31, h * 0.42 + 0.06, d / 2 + 0.01], { r: 0.02 })]));
  const s = outline([[-w / 2 - 0.25, 0], [w / 2 + 0.25, 0], [0, h * 0.85]]); g.add(flat(s, d + 0.5, roof, [0, h - 0.02, -d / 2 - 0.25])); return g;
}
/** A tower with rows of windows, painted once and wrapped around. */
export function tower(r, w, h, d, c, lit = false) {
  const o = document.createElement("canvas"), across = Math.max(2, Math.round(w / 0.55)), up = Math.max(3, Math.round(h / 0.62)); o.width = across * 32; o.height = up * 32; const x = o.getContext("2d"); x.fillStyle = c; x.fillRect(0, 0, o.width, o.height); const e = document.createElement("canvas"); e.width = o.width; e.height = o.height; const y = e.getContext("2d"); y.fillStyle = "#000"; y.fillRect(0, 0, e.width, e.height);
  for (let j = 0; j < up; j++) for (let i = 0; i < across; i++) { const on = r() < 0.72; x.fillStyle = lit ? (on ? "#ffe08a" : "#33477f") : on ? "#e8f8ff" : "#a9d8f0"; x.fillRect(i * 32 + 7, j * 32 + 7, 18, 19); if (lit && on) { y.fillStyle = "#ffc860"; y.fillRect(i * 32 + 7, j * 32 + 7, 18, 19); } }
  const tex = (k) => { const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }, side = new THREE.MeshStandardMaterial({ map: tex(o), roughness: 0.5, ...(lit && { emissiveMap: tex(e), emissive: "#ffffff", emissiveIntensity: 1.1 }) }), top = mat(c);
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [side, side, top, top, side, side]); m.position.y = h / 2; m.castShadow = m.receiveShadow = true; return group(m, box(w + 0.18, 0.2, d + 0.18, "#ffffff", [0, h - 0.02, 0], { r: 0.05 }), box(w * 0.4, 0.4, d * 0.4, c, [w * 0.1, h + 0.1, 0], { r: 0.05 }));
}
/** A soft shine around a lamp. */
let halo; export function shine(c, size, at, strength = 0.9) {
  if (!halo) { const o = document.createElement("canvas"); o.width = o.height = 128; const x = o.getContext("2d"), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.25, "rgba(255,255,255,.45)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); halo = new THREE.CanvasTexture(o); }
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, color: c, transparent: true, opacity: strength, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); s.position.set(...at); s.scale.setScalar(size); s.userData.late = true; return s;
}
export const lamp = (x, z, y = 0, h = 2.6, c = "#ffe08a") => group(tube(0.05, 0.08, h, "#26333f", [x, y, z]), ball(0.2, glow(c, 2), [x, y + h + 0.14, z], { shade: false }), shine(c, 1.7, [x, y + h + 0.14, z + 0.1], 0.75));
export const stars = (r, n = 90) => { const p = []; for (let i = 0; i < n; i++) p.push((r() - 0.5) * 90, 5 + r() * 34, -48); const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); return new THREE.Points(g, new THREE.PointsMaterial({ color: "#ffffff", size: 0.32, fog: false })); };
/** A small shop with a striped awning. */
export function shop(r, w, h, c, roof, lit = false) {
  const pane = lit ? glow("#ffe08a", 1.3) : mat("#cfeefb", { roughness: 0.2 }), n = Math.max(2, Math.round(w / 0.85)), g = group(box(w, h, 2, c, [0, 0, 0], { r: 0.05 }), box(w + 0.24, 0.26, 2.24, roof, [0, h - 0.04, 0], { r: 0.06 }), box(w * 0.94, 0.9, 0.08, pane, [0, 0.12, 1], { r: 0.03 }), box(0.5, 1, 0.12, "#7a4a28", [w * 0.28, 0.02, 1], { r: 0.03 }));
  for (let y = 1.75; y < h - 0.7; y += 1.15) for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * (w / n); g.add(box(0.5, 0.66, 0.08, "#ffffff", [x, y, 1], { r: 0.03 }), box(0.36, 0.52, 0.1, pane, [x, y + 0.07, 1.01], { r: 0.02 })); }
  const k = Math.round(w / 0.4); for (let i = 0; i < k; i++) g.add(box(w / k, 0.08, 0.9, i % 2 ? "#ffffff" : roof, [(i - (k - 1) / 2) * (w / k), 1.2, 1.36], { rx: 0.5, r: 0.02 })); if (r() < 0.5) g.add(box(0.7, 0.45, 0.6, "#dfe7ee", [w * 0.2, h + 0.2, 0], { r: 0.05 })); return g;
}
/** Someone who came to watch. Made of eggs, like the players. */
export function fan(r) {
  const pick = (l) => l[Math.floor(r() * l.length)], skin = pick(["#eebb8a", "#d9995f", "#b5763f", "#8f5a30"]), shirt = pick(["#e8402c", "#ffc823", "#1f74d8", "#22b0c0", "#ff7fb0", "#58b947", "#ffffff", "#8a5ae0"]), up = r() < 0.45, g = group(ball(0.23, shirt, [0, 0.36, 0], { s: [1, 1.35, 0.85] }), ball(0.2, skin, [0, 0.82, 0]));
  g.add(r() < 0.3 ? [tube(0.02, 0.32, 0.18, "#f2d08a", [0, 0.92, 0])] : ball(0.205, pick(["#1b1b22", "#3a2418", "#5a3118", "#e8402c", "#1f74d8"]), [0, 0.87, -0.03], { s: [1.04, 0.9, 1.04] }), [-1, 1].map((k) => up ? beam([k * 0.2, 0.5, 0.05], [k * 0.34, 0.95, 0.05], 0.06, skin) : beam([k * 0.2, 0.52, 0.05], [k * 0.28, 0.24, 0.1], 0.06, shirt)), [-1, 1].map((k) => ball(0.026, "#1b1b22", [k * 0.075, 0.82, 0.19]))); return g;
}
