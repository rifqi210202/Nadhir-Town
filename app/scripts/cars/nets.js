// Patterns for liveries: the body of a car cut open and laid flat, with the roof in the middle, a side on the left and right, the back above and
// the front below. All cars share one layout. The wheels, the line under the windows, the windscreen and the edge of the hood have the same place on
// every pattern, so a drawing made on one of them fits all cars. src/components/ui/livery-net.ts reads such a drawing back.
import * as THREE from "three";
import { cars } from "./models.js";
import { build, eye, layer, spanOf } from "./build.js";

/** Pixels in a metre, the smoothing, the size of the page, the air around it and between the pieces. */
const K = 440, SS = 2, PAGE = [2140, 2200], RIM = 70, GAP = 26, PAD = 24;
/** The measures of the car in the middle, in metres. The others are pulled onto it. */
const any = { a: -1.16, b: 1.16, w: 0.88, sill: 0.13, roof: 1.46, belt: 0.94, rear: -0.66, front: 0.67, roofEnd: 0.19, hood: 0.53, nose: 0.85, tail: 0.94 };
const line = (p, x) => { for (let i = 1; i < p.length; i++) if (x <= p[i][0]) { const [a, b] = [p[i - 1], p[i]]; return a[1] + ((x - a[0]) / (b[0] - a[0])) * (b[1] - a[1]); } return p.at(-1)[1]; };
function measure(c) {
  const [a, b, sill, roof, w, belt] = spanOf(c), high = c.cabin.roof.filter((q) => q[1] > roof - c.crown - 0.16);
  return { a, b, w, sill, roof, belt, rear: c.wheels[0], front: c.wheels[1], roofEnd: high.at(-1)[0], hood: c.cabin.roof.at(-1)[0], nose: line(c.top, b - 0.06), tail: line(c.top, a + 0.06) };
}
/** Where the marks lie on each panel, from 0 to 1. x runs from tail to nose, y from the roof down. */
function marks(m) {
  const x = (v) => (v - m.a) / (m.b - m.a), y = (v) => (m.roof - v) / (m.roof - m.sill), tidy = (list) => list.map((v, i) => Math.round(Math.min(1 - (list.length - i) * 0.01, Math.max((i + 1) * 0.01, v)) * 1e4) / 1e4);
  return { side: [tidy([x(m.rear), x(m.front)]), tidy([y(m.belt)])], top: [tidy([x(m.roofEnd), x(m.hood)]), []], nose: [[], tidy([y(m.nose)])], tail: [[], tidy([y(m.tail)])] };
}
const LONG = Math.round((any.b - any.a) * K), HIGH = Math.round((any.roof - any.sill) * K), WIDE = Math.round(any.w * 2 * K), CUT = Math.round((any.roof - any.nose - 0.14) * K);
const mid = PAGE[0] / 2, y0 = RIM + HIGH + GAP, y1 = y0 + LONG;
/** For each piece where the upper left corner of the upright panel goes, its size, how many quarters it is turned, and how much of its top is left out. */
const pieces = { right: [mid - WIDE / 2 - GAP, y0, LONG, HIGH, 1, 0], left: [mid + WIDE / 2 + GAP, y1, LONG, HIGH, 3, 0], top: [mid + WIDE / 2, y0, LONG, WIDE, 1, 0], nose: [mid - WIDE / 2, y1 + GAP - CUT, WIDE, HIGH, 0, CUT], tail: [mid + WIDE / 2, RIM + HIGH, WIDE, HIGH, 2, 0] };

const mk = (w, h) => { const c = document.createElement("canvas"); c.width = Math.round(w); c.height = Math.round(h); const g = c.getContext("2d", { willReadFrequently: true }); g.imageSmoothingQuality = "high"; return [c, g]; };
const hole = new THREE.ShaderMaterial({ side: THREE.DoubleSide, blending: THREE.NoBlending, vertexShader: "void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: "void main(){ gl_FragColor = vec4(0.); }" });
let r;
/** The body seen straight from the right, above, the front and behind, pulled onto the measures of `any`: how it looks, what belongs to the panel, and where its paint shows. */
function views(slug) {
  if (!r) { r = new THREE.WebGLRenderer({ alpha: true, antialias: false, preserveDrawingBuffer: true, premultipliedAlpha: false }); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.setClearColor(0, 0); }
  const c = cars[slug], car = build(c), scene = new THREE.Scene().add(car), m = measure(c), low = car.userData.chassis, own = low.map((x) => x.material), from = marks(m), to = marks(any), out = {}, cy = (m.roof + m.sill) / 2;
  for (const [name, code, dir, up, wide, high, x, y] of [["right", 0, [0, 0, 1], [0, 1, 0], m.b - m.a, m.roof - m.sill, (m.a + m.b) / 2, cy], ["top", 2, [0, 1, 0], [0, 0, -1], m.b - m.a, 2 * m.w, (m.a + m.b) / 2, 0], ["nose", 3, [1, 0, 0], [0, 1, 0], 2 * m.w, m.roof - m.sill, 0, cy], ["tail", 4, [-1, 0, 0], [0, 1, 0], 2 * m.w, m.roof - m.sill, 0, cy]]) {
    const cam = new THREE.OrthographicCamera(-wide / 2, wide / 2, high / 2, -high / 2, 0.1, 60), W = Math.round(wide * K), H = Math.round(high * K), [, , BW, BH] = pieces[name], key = name === "right" ? "side" : name;
    cam.up.set(...up); eye.set(...dir); cam.position.set(x, y, 0).addScaledVector(eye, 20); cam.lookAt(x, y, 0); cam.updateMatrixWorld();
    const pull = (soft) => { const [o, g] = mk(BW, BH), cuts = (n, i) => [0, ...n[key][i], 1], [fx, fy, tx, ty] = [cuts(from, 0), cuts(from, 1), cuts(to, 0), cuts(to, 1)], S = r.domElement; g.imageSmoothingEnabled = soft; for (let i = 1; i < fx.length; i++) for (let j = 1; j < fy.length; j++) { const l = Math.round(tx[i - 1] * BW), t = Math.round(ty[j - 1] * BH); g.drawImage(S, fx[i - 1] * S.width, fy[j - 1] * S.height, (fx[i] - fx[i - 1]) * S.width, (fy[j] - fy[j - 1]) * S.height, l, t, Math.round(tx[i] * BW) - l, Math.round(ty[j] * BH) - t); } return o; };
    const pixels = (o) => o.getContext("2d").getImageData(0, 0, BW, BH).data;
    r.setSize(W, H, false); layer.value = 7; low.forEach((q) => (q.material = hole)); r.render(scene, cam); const map = pixels(pull(false));
    r.setSize(W * SS, H * SS, false); const both = [0, 1].map((l) => { layer.value = l; r.render(scene, cam); return pull(true); }); low.forEach((q, i) => (q.material = own[i]));
    const [look, g] = mk(BW, BH); both.forEach((o) => g.drawImage(o, 0, 0)); const [p, q] = both.map(pixels), body = new Uint8Array(BW * BH), paint = new Uint8Array(BW * BH);
    for (let i = 0; i < body.length; i++) { body[i] = map[i * 4 + 3] && map[i * 4 + 2] >> 4 === code ? 1 : 0; paint[i] = body[i] && p[i * 4 + 3] > 200 && q[i * 4 + 3] < 110 ? 1 : 0; }
    out[name] = { W: BW, H: BH, body, paint, look };
  }
  layer.value = 0; return { out, marks: from };
}
/** Grows (1) or shrinks (0) a shape by n pixels, round. */
function grow(on, W, H, n, v) {
  const q = on.slice(), disc = []; for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if (x * x + y * y <= n * n) disc.push([x, y]);
  const other = (x, y) => x >= 0 && y >= 0 && x < W && y < H && on[y * W + x] !== v;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (on[y * W + x] === v && (other(x - 1, y) || other(x + 1, y) || other(x, y - 1) || other(x, y + 1))) for (const [i, j] of disc) { const X = x + i, Y = y + j; if (X >= 0 && Y >= 0 && X < W && Y < H) q[Y * W + X] = v; }
  return q;
}
/** All patches of equal pixels: what they are, whether they touch the rim, and whether they cross the middle. */
function patches(on, W, H) {
  const seen = new Uint8Array(W * H), all = [];
  for (let i = 0; i < on.length; i++) { if (seen[i]) continue; const v = on[i], list = [i]; let rim = false, middle = false; seen[i] = 1;
    for (let k = 0; k < list.length; k++) { const p = list[k], x = p % W; if (Math.abs(x - W / 2) < 3) middle = true; if (!x || x === W - 1 || p < W || p >= on.length - W) rim = true; for (const z of [x ? p - 1 : -1, x < W - 1 ? p + 1 : -1, p - W, p + W]) if (z >= 0 && z < on.length && !seen[z] && on[z] === v) { seen[z] = 1; list.push(z); } }
    all.push({ v, list, rim, middle }); }
  return all;
}
/** The outline to cut along: the body without mirrors and slivers, without holes, and a little wider than the car needs. */
function shape(name, on, all) {
  const [, , BW, BH] = pieces[name], W = BW + PAD * 2, H = BH + PAD * 2; let m = new Uint8Array(W * H); for (let y = 0; y < BH; y++) m.set(on.subarray(y * BW, (y + 1) * BW), (y + PAD) * W + PAD);
  const fill = () => patches(m, W, H).forEach((p) => { if (!p.v && !p.rim) p.list.forEach((i) => (m[i] = 1)); });
  m = grow(grow(m, W, H, 12, 1), W, H, 12, 0); fill(); if (name === "top") m = grow(grow(m, W, H, 30, 0), W, H, 30, 1);
  // Seen from the front and behind, nothing sticks out wider than the body below the windows, so the mirrors go. The pattern for all cars loses its thin parts too.
  if (name === "nose" || name === "tail") { let l = W, z = 0; for (let y = Math.round(BH * 0.6); y < BH; y++) for (let x = 0; x < W; x++) if (m[(y + PAD) * W + x]) { l = Math.min(l, x); z = Math.max(z, x); } for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (x < l || x > z) m[y * W + x] = 0; }
  if (name === "top") { let t = H, z = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (m[y * W + x] && (x < W * 0.25 || x > W * 0.75)) { t = Math.min(t, y); z = Math.max(z, y); } m.fill(0, 0, t * W); m.fill(0, (z + 1) * W); }
  if (all) m = grow(grow(m, W, H, 26, 0), W, H, 26, 1);
  const kept = patches(m, W, H).filter((p) => p.v && p.list.length > 2500).sort((a, b) => b.list.length - a.list.length), stay = name === "top" ? kept : name === "tail" ? kept.filter((p) => p.middle) : kept.slice(0, 1); m = new Uint8Array(W * H); stay.forEach((p) => p.list.forEach((i) => (m[i] = 1)));
  // What stands above the front belongs to the windscreen. The page has no room for it, and the paint next to it runs on there anyway.
  const cut = pieces[name][5]; if (cut) m.fill(0, 0, (cut + PAD + 8) * W);
  m = grow(m, W, H, 7, 1); fill(); return soft(m, W, H);
}
/** A mask with smooth edges, as a white picture. */
function soft(m, W, H) { const [c, g] = mk(W, H), im = g.createImageData(W, H); for (let i = 0; i < m.length; i++) if (m[i]) im.data.fill(255, i * 4, i * 4 + 4); g.putImageData(im, 0, 0); const [s, sg] = mk(W, H); sg.filter = "blur(3px)"; sg.drawImage(c, 0, 0); const e = sg.getImageData(0, 0, W, H), d = e.data; for (let i = 0; i < d.length; i += 4) { d[i + 3] = Math.max(0, Math.min(255, (d[i + 3] - 128) * 3.2 + 128)); d[i] = d[i + 1] = d[i + 2] = 255; } sg.putImageData(e, 0, 0); return s; }
const tinted = (mask, color, over) => { const [c, g] = mk(mask.width, mask.height); g.drawImage(mask, 0, 0); g.globalCompositeOperation = "source-in"; g.fillStyle = color; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = "source-atop"; over?.(g); return c; };
const ring = (mask, n, color, dash) => { const [c, g] = mk(mask.width, mask.height); for (let i = 0; i < 24; i++) g.drawImage(mask, Math.cos((i * Math.PI) / 12) * n, Math.sin((i * Math.PI) / 12) * n); g.globalCompositeOperation = "source-in"; g.fillStyle = color; g.fillRect(0, 0, c.width, c.height); if (dash) { g.globalCompositeOperation = "destination-out"; g.drawImage(mask, 0, 0); } return c; };
/** Puts the upright pieces on the page. `f` draws one with the corner of its panel at PAD, PAD. */
function page(f) { const [c, g] = mk(...PAGE); for (const [name, [x, y, , , turn]] of Object.entries(pieces)) { g.save(); g.translate(x, y); g.rotate((turn * Math.PI) / 2); g.translate(-PAD, -PAD); f(g, name === "left" ? "right" : name, () => { if (name === "left") { g.translate(LONG + PAD * 2, 0); g.scale(-1, 1); } }); g.restore(); } return c; }
const file = (c) => c.toDataURL("image/webp", 0.86);

/** The patterns of these cars, where their marks lie, and how many of them have body and paint in each spot. */
window.renderNets = (slugs) => {
  const files = {}, at = {}, seen = {}, shown = {};
  for (const slug of slugs) {
    const { out, marks: here } = views(slug); at[slug] = here; const cut = Object.fromEntries(Object.entries(out).map(([n, v]) => [n, shape(n, v.body)]));
    for (const [n, v] of Object.entries(out)) { (seen[n] ??= new Uint8Array(v.body.length)); (shown[n] ??= new Uint8Array(v.body.length)); for (let i = 0; i < v.body.length; i++) { seen[n][i] += v.body[i]; shown[n][i] += v.paint[i]; } }
    files[slug] = file(page((g, n, flip) => { flip(); g.drawImage(ring(cut[n], 3, "#3f6ea8"), 0, 0); g.drawImage(tinted(cut[n], "#ffffff", (x) => { x.globalAlpha = 0.3; x.drawImage(out[n].look, PAD, PAD); }), 0, 0); }));
  }
  const packed = Object.fromEntries(Object.entries(seen).map(([n, v]) => { const [, , W, H] = pieces[n], [c, g] = mk(W, H), im = g.createImageData(W, H); v.forEach((k, i) => im.data.set([k, shown[n][i], 0, 255], i * 4)); g.putImageData(im, 0, 0); return [n, c.toDataURL()]; }));
  return { files, at, packed };
};
/** One pattern for all cars, from what renderNets counted, and the numbers the game needs to read a drawing back. */
window.renderAnyNet = async (parts) => {
  const seen = {}, shown = {}, many = Object.keys(cars).length;
  for (const part of parts) for (const [n, url] of Object.entries(part)) { const img = new Image(); img.src = url; await img.decode(); const [, , W, H] = pieces[n], [, g] = mk(W, H); g.drawImage(img, 0, 0); const d = g.getImageData(0, 0, W, H).data; seen[n] ??= new Uint8Array(W * H); shown[n] ??= new Uint8Array(W * H); for (let i = 0; i < W * H; i++) { seen[n][i] += d[i * 4]; shown[n][i] += d[i * 4 + 1]; } }
  // Every spot that some car needs, and inside it a dashed line around what nearly every car shows.
  const wide = Object.fromEntries(Object.entries(seen).map(([n, v]) => [n, shape(n, v.map((k) => (k ? 1 : 0)), true)])), safe = Object.fromEntries(Object.entries(shown).map(([n, v]) => { const [, , W, H] = pieces[n]; let m = v.map((k) => (k >= many * 0.75 ? 1 : 0)); m = grow(grow(m, W, H, 14, 1), W, H, 14, 0); patches(m, W, H).forEach((p) => { if (!p.v && !p.rim) p.list.forEach((i) => (m[i] = 1)); }); const n0 = n === "nose" || n === "tail" ? 14 : 26; m = grow(grow(m, W, H, n0, 0), W, H, n0 - 5, 1); patches(m, W, H).forEach((p) => { if (p.v && p.list.length < 7000) p.list.forEach((i) => (m[i] = 0)); }); return [n, soft(m, W, H)]; }));
  return { url: file(page((g, n, flip) => { flip(); g.drawImage(ring(wide[n], 3, "#3f6ea8"), 0, 0); g.drawImage(tinted(wide[n], "#ffffff"), 0, 0); g.drawImage(tinted(safe[n], "#e3f5e6"), PAD, PAD); g.drawImage(ring(safe[n], 3, "#3f9a55", true), PAD, PAD); })), book: { page: PAGE, pieces, any: marks(any) } };
};
