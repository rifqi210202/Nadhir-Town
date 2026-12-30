// Turns the points of shape.js into a car that every 3D view of the game can show: it answers like makeStand in scripts/cars/live.js, and like makeShell in scripts/cars/shell.js for a browser without a graphics card.
import * as THREE from "three";
import { common, eye, layer, live, mat, shadow } from "../cars/build.js";
import { f1Model } from "../../src/game/f1.ts";
import { colorsOf, f1Sheet, net, rgb } from "./coat.js";
import { ENDS, HALF, parts, R, ROOF, TRACK, wheel, WHEELS, WIDE } from "./shape.js";

/** The points of shape.js have the length of the real car. In the game every car is as long as the others, and chubby: shorter, higher and on bigger wheels. */
const K = 0.79, BODY = [0.92 * K, 1.07 * K, K], ROUND = 1.05 * K, WHEEL = [ROUND, ROUND, K], ends = ENDS.map((v) => v * BODY[0]), axles = WHEELS.map((v) => v * BODY[0]);
export const isF1 = (model) => model.startsWith("f1-");
/** All points of some parts in one list: places, normals, colors, how much they shine, and where they are on the sheet. */
function melt(list, colors, size = BODY) {
  const pos = [], nor = [], col = [], uv = [], shine = [], idx = [], tone = (c) => rgb(c.startsWith("#") ? c : colors[c]);
  const put = (p, n, c, s, t) => { pos.push(...p); nor.push(...n); col.push(...c); shine.push(s); uv.push(...t); return pos.length / 3 - 1; };
  for (const q of list) { const c = q.tex ? [1, 1, 1] : tone(q.color), [u0, v0, w, h] = q.tex ? net[q.tex] : [-1, -1, 0, 0], e = 0.0012;
    if (q.pts) {
      const n = q.pts.length, m = q.pts[0].length, N = q.pts.map((r) => r.map(() => [0, 0, 0])), add = (a, b, d) => { const [A, B, D] = [a, b, d].map(([i, j]) => q.pts[i][j]), U = [0, 1, 2].map((k) => B[k] - A[k]), V = [0, 1, 2].map((k) => D[k] - A[k]), x = [U[1] * V[2] - U[2] * V[1], U[2] * V[0] - U[0] * V[2], U[0] * V[1] - U[1] * V[0]]; for (const [i, j] of [a, b, d]) for (let k = 0; k < 3; k++) N[i][j][k] += x[k]; };
      for (let i = 0; i < n - 1; i++) for (let j = 0; j < m - 1; j++) { add([i, j], [i + 1, j], [i, j + 1]); add([i + 1, j], [i + 1, j + 1], [i, j + 1]); }
      // Points that lie on each other, as where a ring closes, share one normal.
      const same = new Map(); q.pts.forEach((r, i) => r.forEach((p, j) => { const key = p.map((v) => Math.round(v * 2e4)).join(); const was = same.get(key); if (was) { for (let k = 0; k < 3; k++) was[k] += N[i][j][k]; N[i][j] = was; } else same.set(key, N[i][j]); }));
      const base = pos.length / 3; q.pts.forEach((r, i) => r.forEach((p, j) => { const v = N[i][j], l = Math.hypot(...v) || 1; put(p, v.map((k) => k / l), c, q.shine, q.tex ? [u0 + e + (w - 2 * e) * (i / (n - 1)), v0 + e + (h - 2 * e) * (j / (m - 1))] : [-1, -1]); }));
      for (let i = 0; i < n - 1; i++) for (let j = 0; j < m - 1; j++) { const a = base + i * m + j, b = a + m; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    } else {
      const poly = q.plate, xs = poly.map((p) => p[0]), ys = poly.map((p) => p[1]), [a, b, d, f] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)], ccw = poly.reduce((s, p, i) => { const o = poly[(i + 1) % poly.length]; return s + p[0] * o[1] - o[0] * p[1]; }, 0) > 0, pts = ccw ? poly : [...poly].reverse(), faces = THREE.ShapeUtils.triangulateShape(pts.map(([x, y]) => new THREE.Vector2(x, y)), []), t = ([x, y]) => (q.tex ? [u0 + e + (w - 2 * e) * ((x - a) / (b - a)), v0 + e + (h - 2 * e) * ((f - y) / (f - d))] : [-1, -1]);
      for (const [z, s] of [[q.z1, 1], [q.z0, -1]]) { const base = pos.length / 3; for (const p of pts) put([p[0], p[1], z], [0, 0, s], c, q.shine, t(p)); for (const [i, j, k] of faces) idx.push(base + i, ...(s > 0 ? [base + j, base + k] : [base + k, base + j])); }
      pts.forEach((p, i) => { const o = pts[(i + 1) % pts.length], l = Math.hypot(o[0] - p[0], o[1] - p[1]) || 1, n = [(o[1] - p[1]) / l, -(o[0] - p[0]) / l, 0], k = [put([p[0], p[1], q.z0], n, c, q.shine, t(p)), put([o[0], o[1], q.z0], n, c, q.shine, t(o)), put([o[0], o[1], q.z1], n, c, q.shine, t(o)), put([p[0], p[1], q.z1], n, c, q.shine, t(p))]; idx.push(k[0], k[1], k[2], k[0], k[2], k[3]); });
    } }
  return { pos: pos.map((v, i) => v * size[i % 3]), nor, col, uv, shine, idx };
}
const vertex = `attribute vec3 tone; attribute vec2 spot; attribute float shiny; varying vec3 p, n, o, vTone; varying vec2 vInfo, vSpot; varying float u, vShiny;
void main(){ p = position; o = normal; u = 0.; vInfo = vec2(0.); vTone = tone; vSpot = spot; vShiny = shiny; n = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.); }`;
const fragment = common + `
varying vec3 vTone; varying vec2 vSpot; varying float vShiny; uniform float coated;
void main(){
  vec3 m = normalize(n), c = vTone; if (coated > .5 && vSpot.x >= 0.) c = texture2D(skin, vSpot).rgb;
  if (dot(m, eye) < -.35) m = -m;
  float low = mix(.62, 1., smoothstep(.06, .5, p.y)); if (coated < .5) low = 1.;       // it is darker close to the road
  float g = gloss(m) * vShiny, L = mix(light(m), coat(m), vShiny) * low;
  // Bright colors stay rich where the lamps shine, and black still shows its form.
  vec3 k = c * L + (.05 + .05 * max(m.y, 0.)) * (1. - c) * .45; gl_FragColor = vec4(min(mix(k, vec3(1.), g * .86), 1.), 1.);
}`;
function meshOf(data, coated) { const g = new THREE.BufferGeometry(); for (const [k, v, n] of [["position", data.pos, 3], ["normal", data.nor, 3], ["tone", data.col, 3], ["spot", data.uv, 2], ["shiny", data.shine, 1]]) g.setAttribute(k, new THREE.Float32BufferAttribute(v, n)); g.setIndex(data.idx); const m = mat(fragment, { coated }); m.vertexShader = vertex; return new THREE.Mesh(g, m); }
/** The helmet of the driver, for a car that is being driven. */
function headOf(model) {
  const own = f1Model(model).helmet, ring = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n), ball = (x, y, r, from, to, c, shine, tall = 1.06) => ({ pts: ring(from, to, 12).map((e) => ring(0, Math.PI * 2, 24).map((f) => [x + Math.cos(f) * Math.cos(e) * r * 1.08, y + Math.sin(e) * r * tall, -Math.sin(f) * Math.cos(e) * r])), color: c, shine }), visor = { pts: ring(-0.2, 0.42, 6).map((e) => ring(-1.05, 1.05, 14).map((f) => [-0.02 + Math.cos(f) * Math.cos(e) * 0.187 * 1.08, 0.85 + Math.sin(e) * 0.187 * 1.06, -Math.sin(f) * Math.cos(e) * 0.187])), color: "#15202c", shine: 1 };
  return [ball(-0.02, 0.85, 0.18, -Math.PI / 2, 0.55, own, 0.9), ball(-0.02, 0.85, 0.1805, 0.55, 0.75, "#15171b", 0.9), ball(-0.02, 0.85, 0.18, 0.75, Math.PI / 2, "#ffffff", 0.9), visor, ball(0.0, 0.62, 0.15, -1.2, 1.2, "#2a2d33", 0.2, 0.9)];
}
const shapes = new Map(), built = (kind, q) => { const key = `${kind} ${q}`; let s = shapes.get(key); if (!s) { s = parts(kind, q); shapes.set(key, s); } return s; };
/** The livery of a car as the sheet that live.js keeps in `live.skin`. @param {string} model @param {number} [size] */
export const f1Coat = (model, size = 2048) => f1Sheet(model, built(f1Model(model).kind, 0.5), size);

/** One car, as makeStand in scripts/cars/live.js gives it. @param {string} model @param {number} [fine] */
export function makeF1(model, fine = 1) {
  const { kind } = f1Model(model), colors = colorsOf(model), all = new THREE.Group(), car = new THREE.Group(), up = new THREE.Group(), c = { ends, half: HALF * K }, body = meshOf(melt(built(kind, fine), colors), 1), head = meshOf(melt(headOf(model), colors), 0), round = melt(wheel(fine), colors, WHEEL), wheels = [];
  up.add(body, head); head.visible = false; const right = meshOf(round, 0), mirror = { ...round, pos: round.pos.map((v, i) => (i % 3 === 2 ? -v : v)), nor: round.nor.map((v, i) => (i % 3 === 2 ? -v : v)), idx: round.idx.map((_, i, l) => l[i % 3 === 1 ? i + 1 : i % 3 === 2 ? i - 1 : i]) }, left = meshOf(mirror, 0);
  for (const x of axles) for (const s of [-1, 1]) { const from = s > 0 ? right : left, m = new THREE.Mesh(from.geometry, from.material); m.position.set(x, R * ROUND, s * TRACK * K); car.add(m); wheels.push(m); }
  const none = new THREE.Group(), glow = new THREE.Mesh(new THREE.PlaneGeometry(0.01, 0.01), new THREE.ShaderMaterial({ uniforms: { color: { value: new THREE.Vector3() } } })); none.visible = glow.visible = false; all.add(shadow(c), glow, car, up, none);
  return { all, up, ev: false, f1: true, kits: {}, pods: none, glow, wheels, spots: {}, ends, wheelR: R * ROUND, deep: (WIDE / 2) * K, head };
}

const light = ([x, y, z]) => 0.5 + 0.44 * Math.max(0, (-0.15 * x + y + 0.1 * z) / 1.016) + 0.3 * Math.max(0, (0.35 * x + 0.25 * y + 0.9 * Math.abs(z)) / 0.997), pack = (r, g, b) => ((255 << 24) | (Math.min(255, b) << 16) | (Math.min(255, g) << 8) | Math.min(255, r)) >>> 0;
function halves(d) { let q = new Uint32Array(d.data.buffer), n = d.width; const out = [q]; for (let k = 0; k < 3; k++) { const m = n / 2, h = new Uint32Array(m * m); for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) { const a = q[2 * j * n + 2 * i], b = q[2 * j * n + 2 * i + 1], c = q[(2 * j + 1) * n + 2 * i], e = q[(2 * j + 1) * n + 2 * i + 1], f = (s) => (((a >> s) & 255) + ((b >> s) & 255) + ((c >> s) & 255) + ((e >> s) & 255)) >> 2; h[j * m + i] = pack(f(0), f(8), f(16)); } out.push(h); q = h; n = m; } return out; }
/** Faces as pen.js wants them: a color each, or three places on the sheet. */
function flat(data, SKIN) {
  const n = data.idx.length / 3, uv = new Float32Array(n * 6), color = new Uint32Array(n); for (let i = 0; i < n; i++) { const f = [0, 1, 2].map((k) => data.idx[i * 3 + k]); if (data.uv[f[0] * 2] >= 0) { f.forEach((v, k) => { uv[i * 6 + k * 2] = data.uv[v * 2] * SKIN; uv[i * 6 + k * 2 + 1] = data.uv[v * 2 + 1] * SKIN; }); continue; } const m = [0, 1, 2].map((k) => (data.nor[f[0] * 3 + k] + data.nor[f[1] * 3 + k] + data.nor[f[2] * 3 + k]) / 3), l = light(m), s = data.shine[f[0]] * 0.1 * Math.max(0, m[1]); color[i] = pack(...[0, 1, 2].map((k) => Math.round(Math.min(1, data.col[f[0] * 3 + k] * l + s + 0.02) * 255))); }
  return { pos: new Float32Array(data.pos), idx: new Uint16Array(data.idx), uv, color };
}
/** The same car for pen.js. @param {string} model @param {boolean} [driven] with the helmet of the driver @param {number} [SKIN] how many dots wide its sheet is */
export function f1Shell(model, driven = false, SKIN = 1024) {
  const { kind } = f1Model(model), colors = colorsOf(model), list = built(kind, 0.42), sheet = f1Sheet(model, list, SKIN, light), body = (q) => flat(melt([...built(kind, q), ...(driven ? headOf(model) : [])], colors), SKIN), turn = (q) => flat(melt(wheel(q), colors, WHEEL), SKIN);
  return { near: body(0.42), far: body(0.2), wheel: turn(0.4), disc: turn(0.2), ends, half: HALF * K, wheels: axles, R: R * ROUND, out: TRACK * K, roof: ROOF * BODY[1], skin: halves(sheet.getContext("2d").getImageData(0, 0, SKIN, SKIN)), wide: SKIN, lift: 0 };
}
