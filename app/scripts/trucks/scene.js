// The trucks of Nadh Truck in 3D: seven cabs from `trucks` in scripts/cars/models.js, built like every car of the game, and behind each what the renter needs, in the livery of the renter. Nadh Truck is only the name of the business, so it is on the warehouse and never on a truck. Photographed by render.mjs.
import * as THREE from "three";
import { build, colored, eye, layer, live, painted, place, shadow, softBox } from "../cars/build.js";
import { trucks } from "../cars/models.js";
import { truckDoor } from "../cars/panels.js";
import { yard } from "./yard.js";

const W = 420, H = 411, SS = 3, WIDE = 4.75, MID = 1.62, NAVY = "#0b3a73";
const canvas = (w, h) => { const o = document.createElement("canvas"); o.width = w; o.height = h; return o; };
const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, preserveDrawingBuffer: true, premultipliedAlpha: false }); renderer.setClearColor(0, 0); renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255), mats = new Map(), M = (hex, shine = 0.35) => { const k = hex + shine; if (!mats.has(k)) mats.set(k, colored(...rgb(hex).map((v) => v * 0.86), shine)); return mats.get(k); };
/** A soft box from corner to corner. */
const block = (m, x0, x1, y0, y1, z0, z1, r = 0.03) => place(softBox(x1 - x0, y1 - y0, z1 - z0, Math.min(r, (x1 - x0) / 2.1, (y1 - y0) / 2.1, (z1 - z0) / 2.1)), m, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
const ball = (m, x, y, z, a, b = a, c = a) => { const g = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 18), m); g.scale.set(a, b, c); g.position.set(x, y, z); return g; };
const rod = (m, x, y, z, r, h, { rx = 0, rz = 0, r2 = r } = {}) => { const g = new THREE.Mesh(new THREE.CylinderGeometry(r2, r, h, 28), m); g.position.set(x, y, z); g.rotation.set(rx, 0, rz); return g; };
/** Something painted on the side: both sides can be read. `draw` gets a canvas with y down, 400 dots for a metre. */
function sign(x0, x1, y0, y1, z, draw) {
  const D = 400, o = canvas(Math.round((x1 - x0) * D), Math.round((y1 - y0) * D)), g = o.getContext("2d"); draw(g, o.width, o.height); const t = new THREE.CanvasTexture(o); t.anisotropy = 8; const m = new THREE.MeshBasicMaterial({ map: t, transparent: true });
  return [1, -1].map((s) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, y1 - y0), m); p.position.set((x0 + x1) / 2, (y0 + y1) / 2, s * z); if (s < 0) p.rotation.y = Math.PI; return p; });
}
const word = (g, text, x, y, size, fill, wide = 1e4) => { g.fillStyle = fill; g.font = `900 ${size}px Baloo, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, x, y, wide); };

/** What every truck has behind the cab: two beams, a tank, flaps, lamps and a bumper. */
function frame(c) {
  const [b] = c.ends, dark = M("#2b3034", 0.2), x0 = c.rear, h = c.half, y = c.deck, out = [block(dark, x0 + 0.05, b + 0.3, y - 0.26, y - 0.1, -0.42, -0.26), block(dark, x0 + 0.05, b + 0.3, y - 0.26, y - 0.1, 0.26, 0.42), block(dark, x0 - 0.02, x0 + 0.1, 0.36, 0.5, -h + 0.06, h - 0.06)];
  for (const s of [-1, 1]) { const front = c.wheels[0] + c.wheelR + 0.1, to = b - 0.05, z = s * (h - 0.24); if (to - front > 0.2) out.push(s > 0 ? block(M("#8b949a", 0.7), front, to, 0.34, y - 0.2, z - 0.14, z + 0.14, 0.09) : block(M("#4a5358", 0.4), front, to, 0.34, y - 0.2, z - 0.14, z + 0.14, 0.04));
    out.push(block(M("#e02a22", 0.6), x0 - 0.05, x0, 0.52, 0.64, s * (h - 0.3) - 0.12, s * (h - 0.3) + 0.12)); for (const w of c.wheels.filter((q) => q < b)) out.push(block(dark, w - c.wheelR - 0.02, w + c.wheelR + 0.02, y - 0.1, y - 0.05, s * (h - 0.2) - 0.2, s * (h - 0.2) + 0.18, 0.02)); }
  return out;
}
/** A bed with a floor of planks. The small ones have the paint of the cab, the large ones ribs of steel. */
function bed(c, fence = 0, says = "") {
  const x0 = c.rear, x1 = c.ends[0] - 0.05, y = c.deck, h = c.half + 0.02, big = c.load > 1.5, wall = big ? 0.36 : 0.3, coat = painted(), rail = M(big ? "#8a5a34" : "#24282b", 0.25), post = M("#c98a4a", 0.2), out = [block(M("#a9713f", 0.1), x0, x1, y - 0.06, y + 0.02, -h, h, 0.02)];
  for (const s of [-1, 1]) { out.push(block(coat, x0, x1, y - 0.04, y + wall, s > 0 ? h - 0.06 : -h, s > 0 ? h : -h + 0.06, 0.025)); for (let i = 0, n = big ? 5 : 3; i <= n; i++) { const x = x0 + 0.05 + ((x1 - x0 - 0.1) * i) / n; out.push(block(painted(big ? 0.8 : 0.9), x - 0.03, x + 0.03, y - 0.05, y + wall + 0.02, s * (h + 0.012) - 0.02, s * (h + 0.012) + 0.02, 0.012)); } }
  for (const x of [x0, x1 - 0.06]) out.push(block(coat, x, x + 0.06, y - 0.04, y + wall + (x > x0 ? 0.1 : 0), -h, h, 0.025));
  if (fence) for (const s of [-1, 1]) { const z = s * (h - 0.05); for (let i = 0, n = big ? 6 : 4; i <= n; i++) { const x = x0 + 0.06 + ((x1 - x0 - 0.12) * i) / n; out.push(block(post, x - 0.028, x + 0.028, y + wall - 0.05, y + wall + fence, z - 0.025, z + 0.025, 0.01)); } for (const k of big ? [0.24, 0.58, 0.96] : [0.3, 0.92]) out.push(block(post, x0, x1, y + wall + fence * k - 0.035, y + wall + fence * k + 0.035, z - 0.02 + s * 0.02, z + 0.02 + s * 0.02, 0.01)); }
  if (fence) for (const x of [x0 + 0.03, x1 - 0.05]) for (const k of [0.3, 0.92]) out.push(block(post, x - 0.02, x + 0.02, y + wall + fence * k - 0.035, y + wall + fence * k + 0.035, -h, h, 0.01)); else out.push(...[-1, 1].map((s) => block(rail, x0, x1, y + wall, y + wall + 0.045, s * (h - 0.03) - 0.035, s * (h - 0.03) + 0.035, 0.018)), block(rail, x1 - 0.07, x1, y + wall, y + wall + 0.36, -h + 0.02, -h + 0.08), block(rail, x1 - 0.07, x1, y + wall, y + wall + 0.36, h - 0.08, h - 0.02), block(rail, x1 - 0.07, x1, y + wall + 0.3, y + wall + 0.36, -h + 0.02, h - 0.02));
  if (says) out.push(...sign(x0 + 0.08, x1 - 0.08, y + 0.0, y + wall - 0.02, h + 0.036, (g, w, t) => word(g, says, w / 2, t * 0.56, t * 0.66, ["#f3f3ee", "#f2a51c", "#c2a77c"].includes(c.paint) ? NAVY : "#ffffff", w * 0.94)));
  return { out, x0, x1, y, h, wall, big };
}
/** Crates full of vegetables in rows, with every row another color. */
function vegetables(c) {
  const { out, x0, x1, y, h, wall } = bed(c, 0, "SAYUR SEGAR"), n = Math.round((x1 - x0 - 0.15) / 0.4), w = (x1 - x0 - 0.18) / n, kinds = [["#e8402c", 0.082, 1], ["#7cc04b", 0.115, 1], ["#ff8a1c", 0.075, 1.5], ["#f6c62b", 0.08, 1.4], ["#7b3fa0", 0.085, 1.3], ["#3f9a35", 0.12, 0.8]], top = y + wall + 0.1;
  for (let i = 0; i < n; i++) for (const [k, z] of [-0.5, 0, 0.5].entries()) { const a = x0 + 0.09 + i * w, zc = z * (h * 1.2), d = h * 0.29, [hue, r, long] = kinds[(i * 2 + k * 5 + (i > 2 ? 1 : 0)) % 6]; out.push(block(M("#d29a5a", 0.15), a + 0.012, a + w - 0.012, y + 0.02, top, zc - d, zc + d, 0.02), block(M("#8a5a34", 0.1), a + 0.0, a + w, top - 0.1, top - 0.07, zc - d - 0.008, zc + d + 0.008, 0.01));
    for (let p = 0; p < 3; p++) for (let q = 0; q < 3; q++) out.push(ball(M(hue, 0.5), a + w * (0.24 + p * 0.26), top + r * 0.45 + (p === 1 && q === 1 ? 0.05 : 0), zc + (q - 1) * d * 0.6, r * (long > 1 ? 1 : 1.05), r, r * long)); }
  return out;
}
/** Bricks, sacks of cement and planks. */
function goods(c) {
  const { out, x0, x1, y, h, wall } = bed(c, 0, "BAHAN BANGUNAN"), len = x1 - x0, f = y + 0.02, top = y + wall, a = x0 + len * 0.06, m = x0 + len * 0.5, b = x1 - len * 0.08;
  for (let k = 0; k < 6; k++) for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const w = (m - a - 0.06) / 4, d = (h * 0.92) / 4, hi = (top - f + 0.24) / 6; if (k < 5 || (i + j) % 3) out.push(block(M(["#c9573f", "#b84a34", "#d66a4c"][(i * 2 + j + k) % 3], 0.1), a + i * w + 0.006, a + (i + 1) * w - 0.006, f + k * hi + 0.005, f + (k + 1) * hi - 0.004, h * 0.93 - (j + 1) * d + 0.006, h * 0.93 - j * d - 0.006, 0.012)); }
  for (let k = 0; k < 4; k++) for (let i = 0; i < 2; i++) { const w = (b - m) / 2, hi = (top - f + 0.3) / 4; out.push(block(M(k % 2 ? "#e9e2d0" : "#d9d0ba", 0.1), m + i * w + 0.01, m + (i + 1) * w - 0.01, f + k * hi, f + (k + 1) * hi + 0.01, h * 0.12, h * 0.92, 0.07), block(M("#2f7ff0", 0.1), m + i * w + w * 0.3, m + (i + 1) * w - w * 0.3, f + k * hi + 0.02, f + (k + 1) * hi - 0.01, h * 0.9, h * 0.925, 0.01)); }
  for (let k = 0; k < 5; k++) for (let j = 0; j < 3; j++) out.push(block(M(["#d9a05c", "#c98a4a", "#e2b071"][(k + j) % 3], 0.1), x0 + 0.08 - (k % 2) * 0.05, b, f + k * 0.12 + 0.02, f + k * 0.12 + 0.12, -h * 0.92 + j * h * 0.29, -h * 0.92 + (j + 1) * h * 0.29 - 0.02, 0.015));
  return out;
}
/** An animal that looks over the side. `at` is where it stands, `s` how large it is. */
function animal(kind, x, y, z, s) {
  const [coat, spot, nose, horn] = { cow: ["#f7f4ec", "#3b2b22", "#e8a79a", "#d8cbb0"], goat: ["#b98a58", "#7a5232", "#5a3c26", "#5b5148"], sheep: ["#fbf7ec", "#fbf7ec", "#3a3230", null] }[kind], m = M(coat, 0.15), out = [], put = (...l) => out.push(...l), fz = Math.sign(z) || 1;
  if (kind === "sheep") for (const [dx, dy, dz, r] of [[0, 0.3, 0, 0.23], [0.16, 0.32, 0.05, 0.18], [-0.17, 0.3, 0, 0.19], [0.03, 0.42, 0.04, 0.17], [-0.08, 0.36, 0.12, 0.17], [0.1, 0.27, 0.14, 0.17]]) put(ball(m, dx, dy, dz, r)); else put(ball(m, 0, 0.32, 0, 0.32, 0.23, 0.21));
  if (kind === "cow") put(ball(M(spot, 0.2), -0.1, 0.4, 0.1, 0.13, 0.12, 0.13), ball(M(spot, 0.2), 0.14, 0.33, 0.12, 0.09, 0.1, 0.11)); for (const dx of [-0.18, 0.18]) for (const dz of [-0.1, 0.1]) put(rod(M(kind === "sheep" ? "#3a3230" : coat, 0.1), dx, 0.09, dz, 0.045, 0.2));
  const hx = 0.32, hy = kind === "cow" ? 0.58 : 0.56, hz = 0.08; put(rod(m, 0.25, 0.45, 0.04, 0.1, 0.26, { rz: -0.6 }), ball(kind === "sheep" ? M(nose, 0.2) : m, hx, hy, hz, 0.145, 0.15, 0.14), ball(M(nose, 0.3), hx + 0.1, hy - 0.05, hz + 0.05, 0.095, 0.075, 0.095)); if (kind === "sheep") put(ball(m, hx - 0.03, hy + 0.12, hz, 0.13, 0.08, 0.13)); if (kind === "cow") put(ball(M(spot, 0.2), hx - 0.06, hy + 0.05, hz + 0.08, 0.08, 0.09, 0.07));
  for (const d of [-1, 1]) { put(ball(M(kind === "sheep" ? nose : kind === "cow" ? spot : coat, 0.1), hx - 0.06, hy + 0.05, hz + d * 0.17, 0.045, 0.035, 0.07), ball(M("#ffffff", 0.6), hx + 0.1, hy + 0.045, hz + d * 0.075, 0.036), ball(M("#14181b", 0.9), hx + 0.128, hy + 0.045, hz + d * 0.082, 0.022)); if (horn) put(rod(M(horn, 0.3), hx - 0.04 - (kind === "goat" ? 0.05 : 0), hy + 0.18, hz + d * 0.08, 0.026, kind === "goat" ? 0.2 : 0.12, { r2: 0.008, rz: kind === "goat" ? 0.6 : 0, rx: kind === "cow" ? d * 0.4 : 0 })); }
  const g = new THREE.Group().add(...out); g.position.set(x, y, z); g.scale.setScalar(s); g.rotation.y = -0.75 * fz; return g;
}
/** A cage with two hens. */
function hens(x, y, z, s) {
  const g = new THREE.Group(), wood = M("#8a5a34", 0.1); g.add(block(wood, -0.22, 0.22, 0, 0.04, -0.2, 0.2, 0.01), block(wood, -0.22, 0.22, 0.38, 0.42, -0.2, 0.2, 0.01)); for (const a of [-0.2, -0.1, 0, 0.1, 0.2]) for (const b of [-0.19, 0.19]) g.add(rod(wood, a, 0.2, b, 0.012, 0.38)); for (const b of [-0.1, 0, 0.1]) for (const a of [-0.21, 0.21]) g.add(rod(wood, a, 0.2, b, 0.012, 0.38));
  for (const [a, b, h] of [[-0.09, 0.02, "#ffffff"], [0.09, 0.04, "#c9713a"]]) g.add(ball(M(h, 0.2), a, 0.14, b, 0.1, 0.1, 0.09), ball(M(h, 0.2), a + 0.05, 0.25, b + 0.03, 0.055), ball(M("#e8261c", 0.4), a + 0.05, 0.31, b + 0.03, 0.035, 0.03, 0.014), ball(M("#ffb01f", 0.4), a + 0.1, 0.245, b + 0.045, 0.025, 0.015, 0.018));
  g.position.set(x, y, z); g.scale.setScalar(s); return g;
}
function animals(c) {
  const { out, x0, x1, y, h, wall, big } = bed(c, c.load > 1.5 ? 0.5 : 0.36, "TERNAK SEHAT"), len = x1 - x0, f = y + (big ? 0.12 : 0.02), k = big ? 1.42 : 1.05;
  const list = big ? [["cow", 0.8, 0.36], ["cow", 0.46, 0.34], ["goat", 0.16, 0.38], ["cow", 0.6, -0.4], ["sheep", 0.26, -0.36]] : [["goat", 0.74, 0.3], ["sheep", 0.36, 0.32], ["sheep", 0.66, -0.34], ["goat", 0.24, -0.34]];
  for (const [kind, at, z] of list) out.push(animal(kind, x0 + len * at - 0.1, f + (kind === "cow" ? 0 : 0.06), z * h * 1.05, k * (kind === "cow" ? 1 : 0.94))); out.push(hens(x1 - 0.3, y + wall + 0.02 + (big ? 0.42 : 0.3), -h * 0.45, big ? 1.1 : 0.85)); return out;
}
/** A closed box: small and square behind the small cabs, tall behind the large ones. */
const boxTop = (c) => c.deck + (c.load > 1.5 ? c.load > 2.3 ? 1.72 : 1.4 : 1.12);
function box(c, coat = "#fbfbf7") {
  const x0 = c.rear - 0.02, x1 = c.ends[0] - 0.05, y = c.deck - 0.02, h = c.half + 0.03, top = boxTop(c); return { x0, x1, y, h, top, out: [block(M(coat, 0.4), x0, x1, y, top, -h, h, 0.07), block(M("#c3ccd1", 0.6), x0 + 0.02, x1 - 0.02, y - 0.03, y + 0.05, -h - 0.012, h + 0.012, 0.02), ...[-1, 1].map((s) => block(M("#c3ccd1", 0.6), x0 + 0.05, x1 - 0.05, top - 0.06, top - 0.02, s * h - 0.02, s * h + 0.02, 0.015))] };
}
/** Who rents a box truck: the color of the cab and the box, and what is painted on its side, w wide and t high. */
const fill = (g, c, draw) => { g.fillStyle = c; g.beginPath(); draw(); g.fill(); }, disc = (g, c, x, y, r, a = 0, b = 7) => fill(g, c, () => g.arc(x, y, r, a, b)), poly = (g, c, ...p) => fill(g, c, () => p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))));
const wave = (g, w, t, c, y, d) => fill(g, c, () => { g.moveTo(0, t); for (let i = 0; i <= 40; i++) g.lineTo((w * i) / 40, t * y + Math.sin(i * 0.62 + d) * t * 0.035); g.lineTo(w, t); });
const renters = {
  parcel: { paint: "#ff7a1a", coat: "#ff7a1a", draw: (g, w, t) => { for (const [y, a] of [[0.2, 0.3], [0.32, 0.18], [0.44, 0.26]]) { g.fillStyle = "#ffffff"; g.fillRect(w * 0.06, t * y, w * a, t * 0.035); } const b = t * 0.36, x = w * 0.68 - b / 2, y = t * 0.14; g.fillStyle = "#e8b878"; g.fillRect(x, y, b, b); g.fillStyle = "#c98f4a"; g.fillRect(x, y, b, b * 0.22); g.fillStyle = "#fff3d6"; g.fillRect(x + b * 0.4, y, b * 0.2, b); word(g, "PAKET", w / 2, t * 0.66, t * 0.21, "#ffffff", w * 0.86); word(g, "KILAT", w / 2, t * 0.86, t * 0.17, "#26333f", w * 0.8); } },
  mart: { paint: "#e2231a", coat: "#fbfbf7", draw: (g, w, t) => { [["#1f63c4", 0.7], ["#ffd23f", 0.8], ["#e2231a", 0.87]].forEach(([c, y]) => { g.fillStyle = c; g.fillRect(0, t * y, w, t * 0.2); }); word(g, "GEMBUL", w / 2, t * 0.22, t * 0.26, "#e2231a", w * 0.86); word(g, "MART", w / 2, t * 0.49, t * 0.26, "#1f63c4", w * 0.8); } },
  super: { paint: "#2f9e44", coat: "#fbfbf7", draw: (g, w, t) => { fill(g, "#2f9e44", () => { g.moveTo(0, t * 0.62); g.quadraticCurveTo(w / 2, t * 0.5, w, t * 0.62); g.lineTo(w, t); g.lineTo(0, t); }); [["#e8301f", 0.2], ["#ff9a1f", 0.4], ["#ffd23f", 0.6], ["#8e44c9", 0.8]].forEach(([c, x]) => { disc(g, c, w * x, t * 0.66, t * 0.095); g.fillStyle = "#1c6e2e"; g.fillRect(w * x - t * 0.008, t * 0.53, t * 0.02, t * 0.06); }); word(g, "SUPER", w / 2, t * 0.2, t * 0.24, "#2f9e44", w * 0.8); word(g, "MARKET", w / 2, t * 0.41, t * 0.17, "#e8301f", w * 0.8); word(g, "SEGAR TIAP HARI", w / 2, t * 0.88, t * 0.11, "#ffffff", w * 0.88); } },
  moving: { paint: "#2b7de0", coat: "#2b7de0", draw: (g, w, t) => { const x = w / 2, k = t * 0.24; poly(g, "#ffd23f", [x - k * 1.25, t * 0.34], [x, t * 0.08], [x + k * 1.25, t * 0.34]); g.fillStyle = "#ffffff"; g.fillRect(x - k * 0.95, t * 0.33, k * 1.9, t * 0.27); g.fillStyle = "#2b7de0"; g.fillRect(x - k * 0.2, t * 0.42, k * 0.4, t * 0.18); g.fillRect(x - k * 0.75, t * 0.4, k * 0.35, t * 0.09); g.fillRect(x + k * 0.4, t * 0.4, k * 0.35, t * 0.09); word(g, "PINDAHAN", w / 2, t * 0.74, t * 0.19, "#ffffff", w * 0.88); word(g, "RUMAH & KOS", w / 2, t * 0.9, t * 0.1, "#ffd23f", w * 0.8); } },
  fish: { paint: "#12a5b8", coat: "#dff6fb", draw: (g, w, t) => { wave(g, w, t, "#7fd6e6", 0.55, 0); wave(g, w, t, "#12a5b8", 0.66, 2); const f = (x, y, k, c) => { fill(g, c, () => g.ellipse(x, y, k, k * 0.55, 0, 0, 7)); poly(g, c, [x - k * 0.8, y], [x - k * 1.5, y - k * 0.5], [x - k * 1.5, y + k * 0.5]); disc(g, "#ffffff", x + k * 0.55, y - k * 0.12, k * 0.17); disc(g, "#14181b", x + k * 0.6, y - k * 0.12, k * 0.08); }; f(w * 0.56, t * 0.45, t * 0.16, "#ff8a1c"); f(w * 0.26, t * 0.56, t * 0.08, "#ffd23f"); word(g, "IKAN SEGAR", w / 2, t * 0.17, t * 0.2, "#0b5f7a", w * 0.88); word(g, "LANGSUNG DARI LAUT", w / 2, t * 0.85, t * 0.1, "#ffffff", w * 0.86); } },
  stage: { paint: "#6a35c9", coat: "#32195f", draw: (g, w, t) => { [["#ff5fa2", 0.1, 0.35], ["#5fd4ff", 0.5, 0.5], ["#ffd23f", 0.9, 0.65]].forEach(([c, a, b]) => { g.globalAlpha = 0.45; poly(g, c, [w * a - 6, 0], [w * a + 6, 0], [w * b + t * 0.16, t * 0.62], [w * b - t * 0.16, t * 0.62]); g.globalAlpha = 1; }); g.strokeStyle = "#ffffff"; g.fillStyle = "#ffffff"; const x = w / 2, k = t * 0.1; disc(g, "#ffffff", x - k, t * 0.46, k * 0.55); disc(g, "#ffffff", x + k * 1.1, t * 0.41, k * 0.55); g.fillRect(x - k * 0.62, t * 0.2, k * 0.2, t * 0.26); g.fillRect(x + k * 1.45, t * 0.15, k * 0.2, t * 0.26); poly(g, "#ffffff", [x - k * 0.62, t * 0.2], [x + k * 1.65, t * 0.13], [x + k * 1.65, t * 0.2], [x - k * 0.62, t * 0.27]); word(g, "KONSER", w / 2, t * 0.71, t * 0.22, "#ffffff", w * 0.86); word(g, "KELILING", w / 2, t * 0.89, t * 0.13, "#ffd23f", w * 0.8); } },
};
function cargo(c, k) {
  const { out, x0, x1, y, h, top } = box(c, k.coat); out.push(...sign(x0 + 0.05, x1 - 0.05, y + 0.07, top - 0.07, h + 0.004, k.draw));
  if (c.load > 1.5) out.push(block(M("#dfe4e7", 0.5), x1 - 0.02, x1 + 0.3, top - 0.42, top - 0.08, -0.46, 0.46, 0.06), block(M("#4a5358", 0.3), x1 + 0.29, x1 + 0.31, top - 0.36, top - 0.14, -0.38, 0.38, 0.01)); return out;
}
/** A kitchen on wheels: a hatch in the side under a striped awning, a counter, and what it sells on the roof. */
function kitchen(c, k) {
  const { out, x0, x1, y, h, top } = box(c, k.coat), len = x1 - x0, a = x0 + len * 0.13, b = x1 - len * 0.13, sill = y + (top - y) * 0.38, lid = top - 0.2, big = c.load > 1.5;
  for (const s of [-1, 1]) { const z = s * h; out.push(block(M("#3a2a20", 0.1), a, b, sill, lid, z - 0.03, z + 0.006, 0.02), block(M("#ffdf9a", 0), a + 0.05, b - 0.05, sill + 0.05, lid - 0.04, z - 0.03, z + 0.009, 0.02), block(M(k.trim, 0.3), a - 0.05, b + 0.05, sill - 0.05, sill + 0.01, z - 0.02, z + s * 0 + 0.17 * (s > 0 ? 1 : 0) + (s < 0 ? 0.02 : 0), 0.02)); if (s < 0) out.push(block(M(k.trim, 0.3), a - 0.05, b + 0.05, sill - 0.05, sill + 0.01, z - 0.17, z + 0.02, 0.02));
    const n = Math.round((b - a + 0.1) / 0.17), w = (b - a + 0.14) / n; for (let i = 0; i < n; i++) { const p = block(M(i % 2 ? "#ffffff" : k.awning, 0.2), a - 0.07 + i * w, a - 0.07 + (i + 1) * w, -0.02, 0.02, -0.02, 0.42, 0.012); p.position.y = 0; p.position.z = 0.19; const g = new THREE.Group().add(p); g.position.set(0, lid + 0.06, z); g.rotation.x = 0.42; if (s < 0) { g.scale.z = -1; g.rotation.x = -0.42; } out.push(g); }
    for (const [i, x] of [0.28, 0.5, 0.72].entries()) out.push(...k.shelf(a + (b - a) * x, sill + 0.01, z + s * 0.08, i)); }
  out.push(...sign(x0 + 0.08, x1 - 0.08, y + 0.03, sill - 0.12, h + 0.004, (g, w, t) => { word(g, k.name, w / 2, t * 0.54, Math.min(t * 0.72, w * 0.2), k.ink, w * 0.92); }), block(M(k.trim, 0.3), x0 + 0.04, x1 - 0.04, top - 0.02, top + 0.05, -h + 0.04, h - 0.04, 0.03), ...k.roof((x0 + x1) / 2, top + 0.05, big ? 0.95 : 0.9)); return out;
}
const cup = (x, y, z, s) => [rod(M("#ffffff", 0.4), x, y + 0.09 * s, z, 0.055 * s, 0.18 * s, { r2: 0.075 * s }), rod(M("#a8693a", 0.3), x, y + 0.09 * s, z, 0.0635 * s, 0.07 * s, { r2: 0.072 * s }), rod(M("#4a2c1a", 0.3), x, y + 0.195 * s, z, 0.082 * s, 0.035 * s, { r2: 0.076 * s })];
const bars = {
  coffee: { name: "KOPI SUSU", paint: "#6b4226", coat: "#8a5a3c", trim: "#f6e6c8", awning: "#4a2c1a", ink: "#fff3d6", shelf: (x, y, z, i) => i === 1 ? [block(M("#c3ccd1", 0.8), x - 0.12, x + 0.12, y, y + 0.2, z - 0.06, z + 0.05, 0.03), block(M("#24282b", 0.4), x - 0.08, x + 0.08, y + 0.05, y + 0.11, z - 0.06, z + 0.07, 0.01)] : cup(x, y, z, 0.9), roof: (x, y, s) => cup(x, y, 0, 3.4 * s) },
  snack: { name: "JAJANAN", paint: "#ffc92e", coat: "#ffc92e", trim: "#e8301f", awning: "#e8301f", ink: "#c81f14", shelf: (x, y, z, i) => i === 1 ? [rod(M("#ffffff", 0.5), x, y + 0.04, z, 0.06, 0.07, { r2: 0.1 }), ...[[-0.04, 0], [0.04, 0.01], [0, 0.03]].map(([a, b]) => ball(M("#b98a62", 0.3), x + a, y + 0.08 + b, z, 0.038))] : [rod(M(i ? "#ffd23f" : "#e8402c", 0.6), x, y + 0.07, z, 0.034, 0.13), rod(M("#ffffff", 0.4), x, y + 0.155, z, 0.012, 0.04)],
    roof: (x, y, s) => [ball(M("#e39a45", 0.4), x, y + 0.14 * s, 0, 0.42 * s, 0.13 * s, 0.3 * s), block(M("#4fae3f", 0.2), x - 0.44 * s, x + 0.44 * s, y + 0.2 * s, y + 0.25 * s, -0.32 * s, 0.32 * s, 0.02), block(M("#7a4526", 0.3), x - 0.41 * s, x + 0.41 * s, y + 0.25 * s, y + 0.34 * s, -0.3 * s, 0.3 * s, 0.04), block(M("#ffcf33", 0.4), x - 0.43 * s, x + 0.43 * s, y + 0.34 * s, y + 0.37 * s, -0.33 * s, 0.33 * s, 0.01), ball(M("#e39a45", 0.4), x, y + 0.38 * s, 0, 0.42 * s, 0.24 * s, 0.31 * s), ...[[-0.2, 0.1], [0, 0.16], [0.2, 0.08], [-0.08, 0], [0.12, -0.05]].map(([a, b]) => ball(M("#fff3d6", 0.2), x + a * s, y + (0.61 - 0.5 * a * a) * s, b * s, 0.024 * s, 0.014 * s, 0.018 * s))] },
};
const bodies = { bed: (c) => bed(c).out, veg: vegetables, goods, live: animals, ...Object.fromEntries(Object.entries(renters).map(([id, k]) => [id, (c) => cargo(c, k)])), coffee: (c) => kitchen(c, bars.coffee), snack: (c) => kitchen(c, bars.snack) };

function camera() {
  const h = (WIDE * H) / W, t = THREE.MathUtils.degToRad(17), away = h / 2 / Math.tan(THREE.MathUtils.degToRad(10)), cam = new THREE.PerspectiveCamera(20, W / H, 0.1, 80);
  eye.set(0, Math.sin(t), Math.cos(t)); cam.position.copy(eye).multiplyScalar(away).add(new THREE.Vector3(0, MID, 0)); cam.lookAt(0, MID, 0); cam.updateMatrixWorld(); return cam;
}
/** Two sheets: a row for each truck, a column for what stands behind the cab. A renter with a livery has the cab painted too; the open beds keep the color of the truck. */
window.trucks = async () => {
  renderer.setSize(W * SS, H * SS, false); layer.value = 9; live.film.value.set(0, 0, 0, 0); live.skinned.value = 0;
  const ids = Object.keys(trucks), names = Object.keys(bodies), sheets = [names.slice(0, 6), names.slice(6)], drawn = sheets.map((l) => canvas(W * l.length, H * ids.length)), cam = camera();
  for (const [j, id] of ids.entries()) {
    const c = trucks[id], cab = build({ ...c, drawCabin: truckDoor(c) }), mid = (c.rear + c.ends[1]) / 2, sh = shadow({ ends: [c.rear - mid, c.ends[1] - mid], half: c.half }); if (c.axles > 1) cab.add(...[-1, 1].map((s) => rod(M("#dfe4e7", 0.8), c.ends[0] + 0.02, 1.7, s * (c.half - 0.12), 0.055, 1.5)));
    for (const [n, list] of sheets.entries()) for (const [i, name] of list.entries()) { live.paint.value.set(...rgb((renters[name] ?? bars[name])?.paint ?? c.paint)); const inner = new THREE.Group().add(cab, ...frame(c), ...bodies[name](c)); inner.position.x = -mid - 0.12; const car = new THREE.Group().add(inner), scene = new THREE.Scene().add(car, sh); car.rotation.y = -0.74; sh.rotation.set(-Math.PI / 2, 0, -0.74); sh.position.set(-0.12 * Math.cos(0.74), 0.002, -0.12 * Math.sin(0.74)); renderer.render(scene, cam); const x = drawn[n].getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(renderer.domElement, i * W, j * H, W, H); }
  }
  return { urls: drawn.map((o) => o.toDataURL("image/webp", 0.86)), book: { frame: [W, H], sheets, ids, wide: WIDE, foot: 0.5 + (MID * Math.cos(THREE.MathUtils.degToRad(17))) / ((WIDE * H) / W) } };
};
window.yard = () => yard();
window.ready = true;
