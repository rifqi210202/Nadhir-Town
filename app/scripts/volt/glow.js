// Light that leaves a car: beams in the air, pools on the ground and halos around the lamps. Used by the shop and by the night stage, see live.js.
import * as THREE from "three";

let dot; const soft = () => { if (dot) return dot; const o = document.createElement("canvas"); o.width = o.height = 128; const g = o.getContext("2d"), f = g.createRadialGradient(64, 64, 2, 64, 64, 64); f.addColorStop(0, "rgba(255,255,255,1)"); f.addColorStop(0.18, "rgba(255,255,255,.75)"); f.addColorStop(0.5, "rgba(255,255,255,.2)"); f.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = f; g.fillRect(0, 0, 128, 128); dot = new THREE.CanvasTexture(o); return dot; };
const add = (color, opacity, map) => map ? new THREE.SpriteMaterial({ map: soft(), color, opacity, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }) : new THREE.MeshBasicMaterial({ color, opacity, vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
const halo = (c, size, [x, y, z], k = 0.9) => { const s = new THREE.Sprite(add(c, k, true)); s.position.set(x, y, z); s.scale.setScalar(size); return s; };
/** A cone of light from a lamp to +x that fades out on its way. */
function cone(c, [x, y, z], long, wide, k) {
  const n = 20, p = [], a = []; for (let i = 0; i < n; i++) { const e = (j) => { const t = (j / n) * Math.PI * 2; return [[0, Math.sin(t) * 0.07, Math.cos(t) * 0.07], [long, Math.sin(t) * wide * 0.42 - y * 0.5, Math.cos(t) * wide]]; }, [q, w] = e(i), [u, v] = e(i + 1); p.push(...q, ...w, ...v, ...q, ...v, ...u); a.push(1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(a, 4)); const m = new THREE.Mesh(g, add(c, k)); m.position.set(x, y, z); return m;
}
/** The pool on the floor in front of a lamp. */
function pool(c, [x, z], long, wide, k) {
  const n = 12, p = [], a = [], at = (i, j) => { const u = i / n, v = (j / n) * 2 - 1, w = 0.25 + (wide - 0.25) * u ** 0.8; return [[x + u * long, 0.05, z + v * w], [1, 1, 1, Math.max(0, (1 - v * v) ** 1.4 * Math.min(1, u * 5) * (1 - u) ** 0.8)]]; };
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (const [q, w] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { const [s, t] = at(i + q, j + w); p.push(...s); a.push(...t); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(a, 4)); return new THREE.Mesh(g, add(c, k));
}
/** All the light of one car. `b` is where it stands: `nose`, `tail`, `top`, `half` and the middle line `z`. Every lamp is { c: color, k: how strong, 0 to 1.2 }.
 * @param {{ nose: number; tail: number; top: number; half: number; z: number }} b
 * @param {{ front?: {c: string; k: number}; fog?: {c: string; k: number}; drl?: {c: string; k: number}; sign?: {c: string; k: number}; stop?: {c: string; k: number}; cabin?: {c: string; k: number}; under?: {c: string; k: number}; bar?: {c: string; k: number} }} on @param {number} [long] */
export function lightUp({ nose, tail, top, half, z }, on, long = 5.5) {
  const g = new THREE.Group(), y = Math.min(0.95, top * 0.43), w = half * 0.7, both = (f) => [-1, 1].forEach((k) => g.add(...[f(k)].flat())), blink = [];
  if (on.front) { const { c, k } = on.front; both((s) => [cone(c, [nose - 0.04, y, z + s * w], long * (0.6 + k * 0.4), 0.5 + long * 0.1, 0.2 * k), pool(c, [nose + 0.25, z + s * w * 0.7], long * (0.55 + k * 0.5), 0.6 + long * 0.13, 0.5 * k), halo(c, 0.95, [nose + 0.03, y, z + s * w], 0.95)]); }
  if (on.fog) { const { c, k } = on.fog; both((s) => [pool(c, [nose + 0.1, z + s * w * 0.8], long * 0.42, 1.3, 0.55 * k), halo(c, 0.55, [nose + 0.03, y * 0.48, z + s * w * 0.95], 0.9)]); }
  if (on.drl) { const { c, k } = on.drl; both((s) => many(4, (i) => halo(c, 0.34, [nose - i * 0.03 + 0.02, y + 0.1 - i * 0.02, z + s * (w * 0.72 + i * 0.09)], 0.75 * k + 0.15))); }
  if (on.bar) { const { c, k } = on.bar; g.add(pool(c, [nose + 0.6, z], long * 1.3, 2.3, 0.4 * k)); many(4, (i) => g.add(halo(c, 0.55, [nose + 0.06, y + 0.2, z - half * 0.6 + i * half * 0.4], 0.85))); }
  if (on.stop) { const { c, k } = on.stop; both((s) => [halo(c, 0.85, [tail - 0.03, y * 1.08, z + s * w], 0.75 + 0.2 * k)]); const p = pool(c, [0, 0], long * 0.35, 1.2, 0.4 * k); p.rotation.y = Math.PI; p.position.set(tail - 0.05, 0, z); g.add(p); }
  if (on.sign) { const { c, k } = on.sign; for (const x of [nose - 0.05, tail + 0.03]) both((s) => many(3, (i) => { const h = halo(c, 0.42, [x - Math.sign(x - (nose + tail) / 2) * i * 0.05, y, z + s * (half * 0.8 + i * 0.07)], 0.55 + k * 0.35); blink.push([h, i]); return h; })); }
  if (on.cabin) { const { c, k } = on.cabin; g.add(halo(c, 1.5, [(nose + tail) / 2 - 0.15, top * 0.74, z], 0.35 + 0.25 * k)); }
  if (on.under) { const { c, k } = on.under, p = halo(c, 1, [(nose + tail) / 2, 0.06, z], 0.4); p.visible = false; const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: soft(), color: c, opacity: 0.5 + k * 0.4, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); m.position.set((nose + tail) / 2, 0.045, z); m.scale.set((nose - tail) * 1.75, 1, half * 4.6); g.add(m); }
  /** Moves the light: indicators run to the side. */
  return { group: g, tick(t) { for (const [h, i] of blink) h.visible = (t * 1.5) % 1 > i * 0.14 && (t * 1.5) % 1 < 0.62; }, drop() { g.traverse((m) => { if (!m.isSprite) m.geometry?.dispose(); m.material?.dispose(); }); } };
}
const many = (n, f) => Array.from({ length: n }, (_, i) => f(i));
