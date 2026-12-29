// The angkots without a camera, so the game can build them too and turn them. The cab or the van comes from build.js like every car; behind it goes the cabin of the coachbuilder, and on top the route, a rack or canvas.
// The door for the passengers is always open and on the left, where the pavement is.
import * as THREE from "three";
import { build, colored, live, painted, place, shadow, softBox } from "../cars/build.js";
import { artOf } from "./face.js";
import { angkots } from "./models.js";

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255), mats = new Map(), M = (hex, shine = 0.35) => { const k = hex + shine; if (!mats.has(k)) mats.set(k, colored(...rgb(hex).map((v) => v * 0.86), shine)); return mats.get(k); };
/** A soft box from corner to corner. */
const block = (m, x0, x1, y0, y1, z0, z1, r = 0.03) => place(softBox(x1 - x0, y1 - y0, z1 - z0, Math.min(r, (x1 - x0) / 2.1, (y1 - y0) / 2.1, (z1 - z0) / 2.1)), m, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
const rod = (m, x, y, z, r, h, { rx = 0, rz = 0 } = {}) => { const g = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 24), m); g.position.set(x, y, z); g.rotation.set(rx, 0, rz); return g; };
const GLASS = "#33404a", FRAME = "#15181a", SEAT = "#2c7fb8", STEEL = "#c3ccd1";

/** A lit sign that can be read from the left, from the right and from the front. */
function board(text, x, y, wide, second) {
  const o = document.createElement("canvas"); o.width = 512; o.height = 96; const g = o.getContext("2d"); g.fillStyle = "#fffbe8"; g.fillRect(0, 0, 512, 96); g.fillStyle = "#14243a"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "900 72px Baloo, sans-serif"; g.fillText(text, 256, 53, 490);
  const t = new THREE.CanvasTexture(o); t.anisotropy = 8; const m = new THREE.MeshBasicMaterial({ map: t }), h = 0.17, deep = 0.09, face = (w, px, pz, ry) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h - 0.03), m); p.position.set(px, y + 0.13, pz); p.rotation.y = ry; return p; };
  return [block(M(second, 0.3), x - deep, x + deep, y + 0.13 - h / 2 - 0.01, y + 0.13 + h / 2 + 0.01, -wide / 2 - 0.02, wide / 2 + 0.02, 0.03), face(wide, x + deep + 0.004, 0, Math.PI / 2), face(wide, x - deep - 0.004, 0, -Math.PI / 2)];
}
/** Two benches along the sides, as in every angkot, seen through the open door. */
const benches = (x0, x1, y, h) => [-1, 1].flatMap((s) => [block(M(SEAT, 0.25), x0 + 0.05, x1 - 0.05, y + 0.18, y + 0.29, s > 0 ? h - 0.36 : -h + 0.08, s > 0 ? h - 0.08 : -h + 0.36, 0.04), block(M("#4a5358", 0.2), x0 + 0.08, x1 - 0.08, y, y + 0.19, s > 0 ? h - 0.3 : -h + 0.1, s > 0 ? h - 0.1 : -h + 0.3, 0.02)]);
/** A rack with a trunk, a bundle and a basket. */
const rack = (x0, x1, y, h) => { const m = M(STEEL, 0.7), out = []; for (const s of [-1, 1]) out.push(rod(m, (x0 + x1) / 2, y + 0.13, s * h, 0.017, x1 - x0, { rz: Math.PI / 2 })); for (const x of [x0, x1]) out.push(rod(m, x, y + 0.13, 0, 0.017, h * 2, { rx: Math.PI / 2 })); for (const s of [-1, 1]) for (const x of [x0, (x0 + x1) / 2, x1]) out.push(rod(m, x, y + 0.06, s * h, 0.015, 0.15)); const l = x1 - x0;
  out.push(block(M("#8a4b2a", 0.3), x0 + l * 0.06, x0 + l * 0.42, y + 0.02, y + 0.24, -h * 0.8, h * 0.1, 0.04), block(M("#e0b25a", 0.3), x0 + l * 0.2, x0 + l * 0.27, y + 0.02, y + 0.248, -h * 0.82, h * 0.12, 0.02), block(M("#d8453a", 0.15), x0 + l * 0.52, x0 + l * 0.9, y + 0.02, y + 0.2, -h * 0.5, h * 0.4, 0.09), block(M("#c98a4a", 0.1), x0 + l * 0.1, x0 + l * 0.4, y + 0.02, y + 0.17, h * 0.2, h * 0.85, 0.05)); return out; };

/** The cabin that a coachbuilder put on a pickup: posts, big windows, an open door with a step, two benches inside. */
function coach(c) {
  const x0 = c.rear, x1 = c.ends[0] + 0.03, y = c.deck, h = c.half, top = c.top2, sill = y + (top - y) * 0.4, head = top - 0.16, coat = c.wood ? M("#c58a4a", 0.35) : painted(), beam = c.wood ? M("#7d4a22", 0.35) : painted(0.92), low = c.wood ? M("#d9a566", 0.35) : M(c.second, 0.4), dark = M(DARKER, 0.2), out = [];
  const a = x0 + 0.1, b = x1 - 0.08, door = [a + 0.08, a + (b - a) * 0.5], n = c.load > 1.3 ? 3 : 2, w = (b - a) / n, under = y - 0.12;
  out.push(block(dark, x0 + 0.05, x1 + 0.2, y - 0.24, y - 0.1, -0.36, 0.36), block(M("#3b444a", 0.15), x0 + 0.02, x1, y - 0.06, y + 0.02, -h + 0.03, h - 0.03, 0.02), ...benches(x0 + 0.06, x1, y, h - 0.02));
  // The right side is whole, with a window for every row.
  out.push(block(low, x0, x1, under, sill - 0.06, h - 0.06, h, 0.025), block(coat, x0, x1, sill - 0.08, sill, h - 0.06, h + 0.004, 0.02), block(coat, x0, x1, head, top, h - 0.06, h, 0.025));
  for (let i = 0; i <= n; i++) out.push(block(beam, a + i * w - 0.05, a + i * w + 0.05, sill - 0.03, head + 0.03, h - 0.055, h + 0.006, 0.018)); out.push(block(M(GLASS, 0.9), a, b, sill, head, h - 0.045, h - 0.025, 0.005)); for (let i = 0; i < n; i++) out.push(block(M("#8fa3ad", 0.6), a + i * w + 0.06, a + (i + 1) * w - 0.06, (sill + head) / 2 - 0.008, (sill + head) / 2 + 0.008, h - 0.03, h - 0.015, 0.004));
  // The left side has the door, without a leaf, and a window next to it.
  out.push(block(low, door[1], x1, under, sill - 0.06, -h, -h + 0.06, 0.025), block(coat, door[1], x1, sill - 0.08, sill, -h - 0.004, -h + 0.06, 0.02), block(coat, x0, x1, head, top, -h, -h + 0.06, 0.025), block(coat, x0, door[0], under, head + 0.02, -h, -h + 0.06, 0.025), block(beam, door[1] - 0.03, door[1] + 0.05, y, head + 0.03, -h - 0.006, -h + 0.055, 0.018), block(beam, b - 0.05, b + 0.05, sill - 0.03, head + 0.03, -h - 0.006, -h + 0.055, 0.018), block(M(GLASS, 0.9), door[1], b, sill, head, -h + 0.025, -h + 0.045, 0.005));
  out.push(block(M(STEEL, 0.5), door[0] - 0.02, door[1] - 0.04, y - 0.2, y - 0.15, -h - 0.1, -h + 0.12, 0.02), rod(M("#ffc823", 0.5), door[0] + 0.03, (y + head) / 2 + 0.06, -h - 0.02, 0.014, (head - y) * 0.6));
  // The end walls, the roof, the lamps and the bumper.
  out.push(block(low, x0, x0 + 0.06, under, sill, -h + 0.02, h - 0.02, 0.025), block(coat, x0, x0 + 0.06, sill - 0.04, sill + 0.03, -h + 0.02, h - 0.02, 0.02), block(coat, x0, x0 + 0.06, head - 0.02, top, -h + 0.02, h - 0.02, 0.025), block(M(GLASS, 0.9), x0 + 0.02, x0 + 0.045, sill, head, -h + 0.1, h - 0.1, 0.005), block(coat, x1 - 0.05, x1 + 0.02, y, top, -h + 0.02, h - 0.02, 0.03)); for (const s of [-1, 0, 1]) out.push(block(beam, x0 - 0.004, x0 + 0.055, sill, head, s * (h - 0.08) - 0.04, s * (h - 0.08) + 0.04, 0.015));
  if (c.wood) for (const s of [-1, 1]) for (let i = 1; i < 6; i++) { const x = x0 + ((x1 - x0) * i) / 6; if (s < 0 && x < door[1] + 0.04) continue; out.push(block(beam, x - 0.018, x + 0.018, under, sill - 0.05, s * h - 0.012, s * h + 0.012, 0.008)); }
  for (const s of [-1, 1]) out.push(block(M("#e02a22", 0.6), x0 - 0.02, x0 + 0.02, y + 0.02, y + 0.16, s * (h - 0.14) - 0.05, s * (h - 0.14) + 0.05, 0.015), block(M("#ff9a1f", 0.6), x0 - 0.02, x0 + 0.02, y + 0.18, y + 0.24, s * (h - 0.14) - 0.05, s * (h - 0.14) + 0.05, 0.015));
  out.push(block(M(c.bumper === "chrome" ? STEEL : DARKER, 0.6), x0 - 0.07, x0 + 0.02, y - 0.24, y - 0.13, -h + 0.05, h - 0.05, 0.03), block(M("#f1f0e8", 0.2), x0 - 0.075, x0 - 0.06, y - 0.12, y - 0.03, -0.16, 0.16, 0.01));
  if (c.wheels[0] < c.ends[0]) for (const s of [-1, 1]) out.push(block(dark, c.wheels[0] - c.wheelR - 0.05, c.wheels[0] + c.wheelR + 0.05, Math.max(y - 0.09, c.wheelR * 2 - 0.02), Math.max(y - 0.05, c.wheelR * 2 + 0.03), s * (h - 0.25) - 0.17, s * (h - 0.25) + 0.17, 0.02));
  out.push(c.canvas ? block(M("#e9d7a8", 0.08), x0 - 0.05, x1 + 0.06, top - 0.03, top + 0.13, -h - 0.04, h + 0.04, 0.075) : block(c.wood ? M("#efe6cf", 0.3) : painted(1.03), x0 - 0.03, x1 + 0.04, top - 0.04, top + 0.06, -h - 0.02, h + 0.02, 0.05)); if (c.canvas) for (let i = 0; i < 4; i++) { const x = x0 + ((x1 - x0) * (i + 0.5)) / 4; out.push(block(M("#cdb57c", 0.08), x - 0.02, x + 0.02, top - 0.06, top + 0.14, -h - 0.05, h + 0.05, 0.07)); }
  return out;
}
const DARKER = "#2b3034";

/** The open door of a van. Its frame and the leaf that slid back follow the round side of the body: rays find out where that is. */
function vanDoor(c, car) {
  car.updateMatrixWorld(true); const ray = new THREE.Raycaster(), skin = car.children.slice(0, 2), y1 = Math.max(...c.cabin.roof.map((q) => q[1])) - 0.1, y0 = c.sill + 0.1, front = c.ends[1] - c.nose - 1.06, wide = c.bus ? 0.62 : 0.6, [a, b] = [front - wide, front];
  const at = (x, y) => { ray.set(new THREE.Vector3(x, y, -4), new THREE.Vector3(0, 0, 1)); return ray.intersectObjects(skin, false)[0]?.point.z ?? -c.half; };
  const sheet = (x0, x1, y0, y1, lift, m, nx = 6, ny = 16) => { const pos = [], uv = [], idx = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const x = x0 + ((x1 - x0) * i) / nx, y = y0 + ((y1 - y0) * j) / ny; pos.push(x, y, at(x, y) - lift); uv.push(1 - i / nx, j / ny); } for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const p = j * (nx + 1) + i; idx.push(p, p + nx + 1, p + 1, p + 1, p + nx + 1, p + nx + 2); } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return new THREE.Mesh(g, m); };
  // What you see inside: the bench at the far side under its window, the floor, and a handle.
  const o = document.createElement("canvas"); o.width = 256; o.height = 512; const g = o.getContext("2d"), box = (f, x, y, w, h, r = 8) => { g.fillStyle = f; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); }; box("#191e22", 0, 0, 256, 512, 0); const s = g.createLinearGradient(0, 0, 0, 512); s.addColorStop(0, "#39434a"); s.addColorStop(1, "#20272c"); g.fillStyle = s; g.fillRect(14, 12, 228, 488); box("#9fc4d6", 40, 60, 176, 128, 14); box("#c9e2ee", 52, 72, 60, 104, 8); box("#1f6496", 22, 226, 212, 92, 18); box(SEAT, 22, 300, 212, 54, 16); box("#4a5358", 34, 350, 188, 50, 6); box("#6b767d", 14, 400, 228, 100, 4); for (let i = 0; i < 5; i++) box("#59636a", 14, 412 + i * 18, 228, 6, 3); box("#ffc823", 226, 150, 9, 210, 5);
  const t = new THREE.CanvasTexture(o); t.anisotropy = 8; const out = [sheet(a, b, y0, y1, 0.008, new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide }))], frame = M(c.second, 0.4);
  for (const [p, q, r, u] of [[a - 0.025, a + 0.015, y0, y1], [b - 0.015, b + 0.025, y0, y1], [a, b, y1 - 0.02, y1 + 0.02]]) out.push(sheet(p, q, r, u, 0.02, frame, 3, 16));
  if (!c.bus) { const l = a - 0.03 - wide * 0.86, r = a - 0.03; if (l > c.ends[0] + 0.12) out.push(sheet(l, r, c.wheelR * 2 + 0.1, y1 - 0.0, 0.035, painted(0.97)), sheet(l + 0.05, r - 0.05, c.belt + 0.07, y1 - 0.05, 0.04, M(FRAME, 0.8)), sheet(l + 0.075, r - 0.075, c.belt + 0.095, y1 - 0.075, 0.043, M(GLASS, 0.9))); }
  out.push(block(M(STEEL, 0.5), a + 0.02, b - 0.02, c.sill, c.sill + 0.05, -c.half - 0.09, -c.half + 0.1, 0.02)); return out;
}
/** Everything of one angkot, with its shadow. @param {string} id */
export function makeAngkot(id) {
  const c = { ...angkots[id] }; c.top2 = c.topOf; c.art = artOf(c); if (c.three) c.wheels = [c.wheels[0], c.ends[1] + 5];
  const cab = build(c), extra = [], peak = Math.max(...c.cabin.roof.map((q) => q[1])) + c.crown, mid = (c.rear + c.ends[1]) / 2;
  // The bemo has one wheel in front, under its nose.
  if (c.three) { const own = cab.children.filter((m) => m.position.x > c.ends[1] + 1); for (const m of own) cab.remove(m); const w = own[0]; if (w) for (const s of [-1, 1]) { const m = own.find((q) => Math.sign(q.position.z) === s) ?? w; m.position.set(c.ends[1] - 0.2, c.wheelR, s * 0.004); m.scale.z = 0.62; extra.push(m); } extra.push(block(painted(0.95), c.ends[1] - 0.46, c.ends[1] + 0.08, c.wheelR * 2 - 0.04, c.wheelR * 2 + 0.05, -0.17, 0.17, 0.04)); }
  extra.push(...(c.load ? coach(c) : vanDoor(c, cab)));
  const roof = c.load ? c.top2 + 0.05 : peak - 0.02, x = c.load ? (c.rack ? c.ends[0] + 0.06 : c.ends[0] - 0.02) : c.cabin.roof.at(-3)[0] - 0.16; extra.push(...board(c.sign, x, roof, Math.min(1.24, c.half * 1.35), c.second));
  if (c.rack) extra.push(...rack(c.rear + 0.08, c.ends[0] - 0.14, c.top2 + 0.06, c.half - 0.12));
  if (c.wood) for (const s of [-1, 1]) extra.push(block(painted(0.95), c.ends[1] - 0.86, c.ends[1] - 0.12, 0.6, 0.72, s * (c.half - 0.06) - 0.12, s * (c.half - 0.06) + 0.12, 0.058));
  if (c.bus) for (const s of [-1, 1]) extra.push(block(M(DARKER, 0.3), c.ends[0] + 0.5, c.ends[1] - 1.1, peak - 0.05, peak + 0.1, s * 0.3 - 0.24, s * 0.3 + 0.24, 0.05)); else if (c.ev && !c.load) extra.push(block(M("#dfe7ea", 0.4), c.ends[0] + 0.4, c.ends[0] + 1.2, peak - 0.05, peak + 0.07, -0.34, 0.34, 0.05));
  if (c.bumper === "bull") for (const y of [0.62, 0.86]) extra.push(rod(M(STEEL, 0.8), c.ends[1] + 0.05, y, 0, 0.026, 1.0, { rx: Math.PI / 2 }));
  const car = new THREE.Group().add(cab, ...extra); car.position.x = -mid; return { car: new THREE.Group().add(car), sh: shadow({ ends: [c.rear - mid, c.ends[1] - mid], half: c.half }), paint: rgb(c.paint), wide: c.ends[1] - c.rear };
}
/** @param {string} id */
export const angkotPaint = (id) => live.paint.value.set(...rgb(angkots[id].paint));
