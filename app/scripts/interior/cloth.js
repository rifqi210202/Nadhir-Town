// What an interior is made of: the fourteen materials of src/game/interior.ts, each with a weave, a grain or a shine of its own, drawn here in greys and tinted in any color.
import * as THREE from "three";
import { dice } from "../towns/toys.js";

const S = 512, sheets = new Map(), done = new Map();
/** A grey picture that repeats without a seam, about one for every `size` units. */
function sheet(id, draw) {
  if (sheets.has(id)) return sheets.get(id); const o = document.createElement("canvas"); o.width = o.height = S; const g = o.getContext("2d"); draw(g, dice(id.length * 97 + 5)); const t = new THREE.CanvasTexture(o); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; sheets.set(id, t); return t;
}
const grey = (v, a = 1) => `rgba(${v},${v},${v},${a})`, fill = (g, v) => { g.fillStyle = grey(v); g.fillRect(0, 0, S, S); };
/** The same thing at every edge it crosses, so that the picture repeats. */
const round = (x, y, r, f) => { for (const u of [-S, 0, S]) for (const v of [-S, 0, S]) if (x + u > -r && x + u < S + r && y + v > -r && y + v < S + r) f(x + u, y + v); };
const dots = (g, r, n, size, low, high, a) => { for (let i = 0; i < n; i++) { const x = r() * S, y = r() * S, k = size * (0.5 + r()); g.fillStyle = grey(Math.round(low + r() * (high - low)), a); round(x, y, k, (u, v) => { g.beginPath(); g.ellipse(u, v, k, k * (0.5 + r() * 0.5), r() * 3, 0, 7); g.fill(); }); } };
/** Pores and fine creases between little cells. */
const grain = (g, r, n, a) => { for (let i = 0; i < n; i++) { const x = r() * S, y = r() * S, k = 7 + r() * 8; g.strokeStyle = grey(120, a); g.lineWidth = 1.6; round(x, y, k, (u, v) => { g.beginPath(); for (let j = 0; j <= 6; j++) { const t = (j / 6) * 6.283; g.lineTo(u + Math.cos(t) * k, v + Math.sin(t) * k * 0.75); } g.stroke(); }); } };
const draws = {
  fabric: (g) => { fill(g, 212); const n = 32, q = S / n; for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) { const on = (i + k) % 8 === 0 || (i - k + 64) % 8 === 0; g.fillStyle = grey(on ? 150 : (i + k) % 2 ? 236 : 200); g.beginPath(); g.roundRect(i * q + 1, k * q + 1, q - 2, q - 2, 4); g.fill(); } },
  vinyl: (g, r) => { fill(g, 236); grain(g, r, 700, 0.16); },
  leather: (g, r) => { fill(g, 232); grain(g, r, 900, 0.34); dots(g, r, 500, 2, 120, 160, 0.4); },
  suede: (g, r) => { fill(g, 214); dots(g, r, 900, 34, 170, 255, 0.07); dots(g, r, 7000, 2, 150, 255, 0.35); },
  velvet: (g, r) => { fill(g, 205); dots(g, r, 500, 60, 160, 255, 0.08); dots(g, r, 9000, 1.6, 140, 255, 0.4); },
  alcantara: (g, r) => { fill(g, 212); dots(g, r, 14000, 1.7, 140, 255, 0.42); dots(g, r, 300, 40, 180, 250, 0.06); },
  nappa: (g, r) => { fill(g, 236); grain(g, r, 260, 0.08); const n = 4, q = S / n; for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) for (const o of [0, 0.5]) { const x = (i + o + 0.25) * q, y = (k + o + 0.25) * q; round(x, y, q, (u, v) => { const l = g.createRadialGradient(u, v, 2, u, v, q * 0.5); l.addColorStop(0, grey(255, 0.95)); l.addColorStop(0.7, grey(232, 0.5)); l.addColorStop(1, grey(140, 0)); g.save(); g.beginPath(); g.moveTo(u, v - q / 2); g.lineTo(u + q / 2, v); g.lineTo(u, v + q / 2); g.lineTo(u - q / 2, v); g.closePath(); g.clip(); g.fillStyle = l; g.fillRect(u - q / 2, v - q / 2, q, q); g.restore(); g.strokeStyle = grey(110, 0.8); g.lineWidth = 5; g.beginPath(); g.moveTo(u, v - q / 2); g.lineTo(u + q / 2, v); g.lineTo(u, v + q / 2); g.lineTo(u - q / 2, v); g.closePath(); g.stroke(); }); } },
  carbon: (g) => { fill(g, 90); const n = 16, q = S / n; for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) { const up = (i + k) % 4 < 2, l = up ? g.createLinearGradient(0, k * q, 0, (k + 1) * q) : g.createLinearGradient(i * q, 0, (i + 1) * q, 0); l.addColorStop(0, grey(up ? 120 : 60)); l.addColorStop(0.5, grey(up ? 255 : 130)); l.addColorStop(1, grey(up ? 120 : 60)); g.fillStyle = l; g.fillRect(i * q, k * q, q, q); } },
  wood: (g, r) => { fill(g, 214); for (let i = 0; i < 90; i++) { const y = r() * S, a = 6 + r() * 16, f = 1 + Math.floor(r() * 2), p = r() * 6; g.strokeStyle = grey(r() < 0.5 ? 120 : 250, 0.18 + r() * 0.25); g.lineWidth = 1.5 + r() * 7; for (const o of [-S, 0, S]) { g.beginPath(); for (let x = 0; x <= S; x += 8) g.lineTo(x, y + o + Math.sin((x / S) * 6.283 * f + p) * a); g.stroke(); } } },
  rubber: (g) => { fill(g, 200); const n = 8, q = S / n; for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) { g.fillStyle = grey(110); g.beginPath(); g.roundRect(i * q + 4, k * q + 4, q - 8, q - 8, 12); g.fill(); g.fillStyle = grey(245); g.beginPath(); g.roundRect(i * q + 8, k * q + 6, q - 18, q - 18, 10); g.fill(); } },
  wool: (g, r) => { fill(g, 190); for (let i = 0; i < 2600; i++) { const x = r() * S, y = r() * S, k = 7 + r() * 6, l = 175 + r() * 80; round(x, y, k, (u, v) => { g.fillStyle = grey(110, 0.35); g.beginPath(); g.arc(u + 1.5, v + 2.5, k, 0, 7); g.fill(); g.fillStyle = grey(Math.round(l)); g.beginPath(); g.arc(u, v, k, 0, 7); g.fill(); }); } },
  denim: (g, r) => { fill(g, 206); const n = 64, q = S / n; for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) { g.fillStyle = grey((i + k) % 4 < 2 ? 238 : 150, 0.75); g.fillRect(i * q, k * q, q, q * 0.8); } dots(g, r, 260, 26, 190, 255, 0.09); },
  batik: (g) => { fill(g, 128); const n = 4, q = S / n, petal = (x, y, a) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = grey(250); g.beginPath(); g.ellipse(q * 0.25, 0, q * 0.215, q * 0.135, 0, 0, 7); g.fill(); g.strokeStyle = grey(90); g.lineWidth = 3; g.beginPath(); g.ellipse(q * 0.25, 0, q * 0.15, q * 0.08, 0, 0, 7); g.stroke(); g.fillStyle = grey(70); for (const o of [-0.045, 0.045]) { g.beginPath(); g.arc(q * (0.25 + o), 0, q * 0.022, 0, 7); g.fill(); } g.restore(); };
    for (let i = 0; i <= n; i++) for (let k = 0; k <= n; k++) { for (let j = 0; j < 4; j++) petal(i * q, k * q, Math.PI / 4 + (j * Math.PI) / 2); g.fillStyle = grey(255); for (const [u, v] of [[0, 0], [0.5, 0]]) { g.beginPath(); g.arc((i + u) * q, (k + v) * q, q * 0.035, 0, 7); g.fill(); } } },
  songket: (g) => { fill(g, 120); const n = 8, q = S / n; for (let i = 0; i < n * 8; i++) { g.fillStyle = grey(i % 2 ? 150 : 100, 0.5); g.fillRect(0, (i * q) / 8, S, q / 16); } for (let i = 0; i <= n; i++) for (let k = 0; k <= n; k++) for (const [size, v] of [[0.46, 255], [0.33, 110], [0.2, 255]]) { const x = (i + (k % 2) / 2) * q, y = k * q; g.fillStyle = grey(v); g.beginPath(); g.moveTo(x, y - q * size); g.lineTo(x + q * size, y); g.lineTo(x, y + q * size); g.lineTo(x - q * size, y); g.fill(); } },
};
/** How each one takes the light. `size`: how many units one picture covers. */
const looks = {
  fabric: { size: 0.42, bump: 1.4, roughness: 0.92 }, vinyl: { size: 0.5, bump: 0.6, roughness: 0.42, clearcoat: 0.25, clearcoatRoughness: 0.35 }, leather: { size: 0.55, bump: 1.6, roughness: 0.5, clearcoat: 0.18, clearcoatRoughness: 0.45 }, suede: { size: 0.8, bump: 0.5, roughness: 1, sheen: 0.7, sheenRoughness: 0.6 }, velvet: { size: 0.9, bump: 0.4, roughness: 0.85, sheen: 1, sheenRoughness: 0.3 },
  alcantara: { size: 0.5, bump: 0.9, roughness: 1, sheen: 0.8, sheenRoughness: 0.75 }, nappa: { size: 0.42, bump: 3.2, roughness: 0.38, clearcoat: 0.3, clearcoatRoughness: 0.3 }, carbon: { size: 0.2, bump: 0.4, roughness: 0.32, metalness: 0.35, clearcoat: 1, clearcoatRoughness: 0.05 }, wood: { size: 0.8, bump: 0.2, roughness: 0.4, clearcoat: 1, clearcoatRoughness: 0.06 }, rubber: { size: 0.4, bump: 3, roughness: 0.8 }, wool: { size: 0.34, bump: 4, roughness: 1 },
  denim: { size: 0.36, bump: 1.2, roughness: 0.95 }, batik: { size: 0.62, bump: 0.5, roughness: 0.85 }, songket: { size: 0.7, bump: 1.4, roughness: 0.45, metalness: 0.25, sheen: 0.8, sheenRoughness: 0.35 },
};
const pale = new THREE.Color("#ffffff");
/** The material in a color, as three.js wants it. The lamps have none: they are light, see `beam` in parts.js. */
export function cloth(id, color) {
  const key = id + color; if (done.has(key)) return done.get(key); const { size, bump, ...how } = looks[id], map = sheet(id, draws[id]), m = new THREE.MeshPhysicalMaterial({ color, map, bumpMap: map, bumpScale: bump, ...how }); m.userData.size = size;
  if (how.sheen) m.sheenColor = new THREE.Color(color).lerp(pale, 0.2); if (id === "carbon") m.color.lerp(pale, 0.12); if (id === "denim") m.color.multiplyScalar(0.62); done.set(key, m); return m;
}
/** Lays the picture of the material flat on every side of a shape, in its own size, so that a small part is not stretched. */
export function laid(m) {
  const size = m.material.userData.size; if (!size) return m; const g = m.geometry, p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { const a = Math.abs(n.getX(i)), b = Math.abs(n.getY(i)), c = Math.abs(n.getZ(i)), x = p.getX(i) * m.scale.x, y = p.getY(i) * m.scale.y, z = p.getZ(i) * m.scale.z; uv.set((b >= a && b >= c ? [x, z] : a >= c ? [z, y] : [x, y]).map((v) => v / size + 0.5), i * 2); }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); return m;
}
