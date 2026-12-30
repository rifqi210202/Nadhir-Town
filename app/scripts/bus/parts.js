// A coach in 3D, for its picture and for the viewer in the game. The nose points to +x.
import * as THREE from "three";
import { shadow } from "../cars/build.js";
import { ball, beam, box, group, tube } from "../towns/toys.js";
import { bodies, liveries } from "./models.js";
import { backOf, frontOf, sideOf } from "./paint.js";

const HALF = 0.9, R = 0.34, LIFT = 0.14, SEG = 7;
const chrome = new THREE.MeshStandardMaterial({ color: "#e6edf3", metalness: 0.9, roughness: 0.2 }), rubber = new THREE.MeshStandardMaterial({ color: "#20262d", roughness: 0.8 }), dark = new THREE.MeshStandardMaterial({ color: "#12171d", roughness: 0.7 });
const glow = new THREE.MeshStandardMaterial({ color: "#1fd6b4", emissive: "#0f9c84", roughness: 0.4 });
const coat = (more) => new THREE.MeshPhysicalMaterial({ roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 0.7, ...more });
const skin = (canvas) => { const t = new THREE.CanvasTexture(canvas); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return coat({ map: t }); };

/** A box with round edges whose nose leans back and bows, and whose sides swell a little. Every face keeps its own picture. */
function shell(c, materials) {
  const size = [c.long, c.high - LIFT, HALF * 2], n = [44, 30, 24], g = new THREE.BoxGeometry(1, 1, 1, ...n), p = g.attributes.position, uv = g.attributes.uv, r = c.round, v = new THREE.Vector3(), q = new THREE.Vector3(), sum = new Map();
  /** Seven of the steps lie in the round edge, the others share what is in between. */
  const step = (x, i) => { const k = Math.round((x + 0.5) * n[i]), h = size[i] / 2, m = Math.min(k, n[i] - k), d = m <= SEG ? (m / SEG) * r : r + ((m - SEG) / (n[i] - 2 * SEG)) * (size[i] - 2 * r); return k * 2 <= n[i] ? -h + d : h - d; };
  for (let i = 0; i < p.count; i++) {
    v.set(step(p.getX(i), 0), step(p.getY(i), 1), step(p.getZ(i), 2)); q.set(...size.map((s, k) => Math.max(-(s / 2 - r), Math.min(s / 2 - r, v.getComponent(k))))); v.sub(q); if (v.lengthSq() > 1e-12) v.setLength(r); v.add(q);
    const up = v.y / size[1] + 0.5, nose = Math.max(0, (v.x - (c.long / 2 - 1.1)) / 1.1), tail = Math.max(0, (-v.x - (c.long / 2 - 0.6)) / 0.6), z = v.z / HALF;
    v.x -= nose ** 1.6 * (c.rake * Math.max(0, up - 0.36) ** 1.35 * 1.9 + c.bow * z * z * 0.8 + 0.08 * Math.max(0, 0.16 - up) * 6); v.x += tail ** 2 * (0.1 * up ** 2 + 0.06 * z * z); v.z *= 1 + 0.06 * Math.sin(Math.PI * Math.min(1, up * 1.05)); v.y -= 0.03 * z * z * up;
    v.y += size[1] / 2 + LIFT; p.setXYZ(i, v.x, v.y, v.z);
  }
  // The pictures lie flat on their sides, and light runs smoothly over the edges between them.
  for (const [f, { start, count }] of g.groups.entries()) for (let k = start; k < start + count; k++) { const i = g.index.getX(k), y = p.getY(i) / c.high; if (f < 2) uv.setXY(i, f ? 0.5 + p.getZ(i) / (2 * HALF * 1.06) : 0.5 - p.getZ(i) / (2 * HALF * 1.06), y); else if (f > 3) uv.setXY(i, f === 4 ? p.getX(i) / c.long + 0.5 : 0.5 - p.getX(i) / c.long, y); }
  g.computeVertexNormals(); const nor = g.attributes.normal, key = (i) => `${p.getX(i).toFixed(4)},${p.getY(i).toFixed(4)},${p.getZ(i).toFixed(4)}`; for (let i = 0; i < p.count; i++) { const k = key(i), s = sum.get(k) ?? new THREE.Vector3(); s.x += nor.getX(i); s.y += nor.getY(i); s.z += nor.getZ(i); sum.set(k, s); } for (let i = 0; i < p.count; i++) { const s = sum.get(key(i)).clone().normalize(); nor.setXYZ(i, s.x, s.y, s.z); }
  return new THREE.Mesh(g, materials);
}
const wheel = (x) => [-1, 1].map((s) => { const g = group(), turn = (m) => { m.rotation.x = Math.PI / 2; return m; }, disc = turn(tube(R * 0.66, R * 0.66, 0.03, chrome, [0, 0, 0], { sides: 44 })); disc.position.set(0, 0, s * 0.1);
  g.add(turn(new THREE.Mesh(new THREE.LatheGeometry([[R * 0.6, -0.12], [R * 0.9, -0.13], [R * 0.98, -0.09], [R, 0], [R * 0.98, 0.09], [R * 0.9, 0.13], [R * 0.6, 0.12]].map(([a, b]) => new THREE.Vector2(a, b)), 48), rubber)), disc, ball(R * 0.24, chrome, [0, 0, s * 0.12], { s: [1, 1, 0.6] }));
  for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5; g.add(ball(R * 0.075, dark, [Math.cos(a) * R * 0.45, Math.sin(a) * R * 0.45, s * 0.115], { s: [1, 1, 0.5] })); } g.position.set(x, R, s * (HALF - 0.06)); return g; });

/** Where the wheels stand: one axle in front, and one or two behind. */
export const axlesOf = (c) => [c.long / 2 - 0.86, ...(c.axles > 2 ? [-c.long / 2 + 1.34, -c.long / 2 + 0.62] : [-c.long / 2 + 0.92])];
/** @param {string} body @param {string} livery @param {string} no The number on its side. @param {boolean} ev Whether it runs on electricity. */
export function makeBus(body, livery = "parahyangan", no = "01", ev = false) {
  const c = bodies[body], look = liveries[livery], g = new THREE.Group(), axles = axlesOf(c), roof = coat({ color: look.roof });
  g.add(shell(c, [skin(frontOf(c, livery, HALF, no, ev)), skin(backOf(c, livery, HALF, no, ev)), roof, dark, skin(sideOf(c, livery, axles, R, 1, no, ev)), skin(sideOf(c, livery, axles, R, -1, no, ev))]), ...axles.flatMap(wheel));
  // The cooler on the roof, and the mirrors that hang down like ears.
  const deck = c.glass === "deck", top = c.high, pale = coat({ color: livery === "elang" ? "#3a4048" : "#eef2f5" }); g.add(box(1.25, deck ? 0.1 : 0.17, 1.05, pale, [-0.25, top - 0.03, 0], { r: 0.05 })); for (const x of [-0.55, 0.05]) g.add(tube(0.19, 0.19, 0.03, dark, [x, top + (deck ? 0.06 : 0.13), 0]));
  if (ev) { const low = deck ? 0.09 : 0.14; for (const [x, w] of [[-c.long * 0.34, 0.78], [c.long * 0.2, 0.8]]) g.add(box(w, low, 1.12, dark, [x, top - 0.03, 0], { r: 0.04 }), box(w * 0.8, 0.02, 0.07, glow, [x, top - 0.025 + low, 0.36], { r: 0.01 }), box(w * 0.8, 0.02, 0.07, glow, [x, top - 0.025 + low, -0.36], { r: 0.01 })); }
  const nx = c.long / 2 - 0.16 - c.rake * 0.5, my = deck ? top * 0.56 : top * 0.86; for (const s of [-1, 1]) g.add(beam([nx - 0.05, my, s * (HALF - 0.06)], [nx + 0.24, my + 0.05, s * (HALF + 0.09)], 0.035, roof), box(0.12, 0.4, 0.17, roof, [nx + 0.25, my - 0.36, s * (HALF + 0.09)], { r: 0.05 }), box(0.02, 0.3, 0.12, chrome, [nx + 0.185, my - 0.31, s * (HALF + 0.09)], { r: 0.008 }));
  g.traverse((m) => { if (m.isMesh) m.castShadow = m.receiveShadow = false; });
  return { car: g, sh: shadow({ ends: [-c.long / 2, c.long / 2], half: HALF }) };
}
