// The car wash in 3D, without a camera: ten bays in two rows, seen from the corner where the noses point. The noses point to +x, and metres are metres.
// The picture (render.mjs) and the live view in the game (live.js) both build it from here.
import * as THREE from "three";
import { ball, box, bush, dice, flat, group, mat, outline, place, put, tree, tube } from "../towns/toys.js";

const WIDE = 2.75, DEEP = 2.95, many = (n, f) => Array.from({ length: n }, (_, i) => f(i));
/** The middle of each bay on the ground: 1 to 5 in front, 6 to 10 behind, from left to right. */
export const BAYS = many(10, (i) => [i < 5 ? DEEP : -DEEP, (2 - (i % 5)) * WIDE]);
const TINTS = ["#ff5f8a", "#ffb31f", "#2fb8e8", "#58c04a", "#9a6be0"], HIGH = 2.55;
export const SHIRTS = ["#1f8be0", "#ff8a1c", "#e8402c", "#2fa85a", "#8a3fd6"];

/** A word on a board. */
export function letters(text, w, h, back, ink, [x, y, z], ry = 0) {
  const o = document.createElement("canvas"); o.width = 1024; o.height = Math.round((1024 * h) / w); const g = o.getContext("2d"); const write = (words) => { g.fillStyle = back; g.fillRect(0, 0, o.width, o.height); g.fillStyle = ink; const font = (k) => `${o.height * k}px "Lilita One", Baloo, sans-serif`; g.font = font(0.86); g.font = font(Math.min(0.86, (0.86 * o.width * 0.94) / g.measureText(words).width)); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(words, o.width / 2, o.height * 0.54); }; write(text);
  const t = new THREE.CanvasTexture(o); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 })); if (w > 5) m.material.userData.write = (words) => { write(words || text); t.needsUpdate = true; }; m.position.set(x, y, z); m.rotation.y = ry; return m;
}
/** Paints a new name on the big sign of a shop, or the first one again. */
export function rename(root, name) { root.traverse((m) => m.material?.userData?.write?.(name?.toUpperCase())); }
/** A worker in the shirt of the house, with a cap. The hands are at the front (+z). */
export function worker(shirt) {
  return group(tube(0.12, 0.13, 0.46, "#2b4a78", [0, 0, 0]), box(0.34, 0.12, 0.3, "#ffd23f", [0, 0, 0.03], { r: 0.05 }), tube(0.15, 0.19, 0.5, shirt, [0, 0.42, 0]), ball(0.2, "#e8b48c", [0, 1.1, 0]), put(new THREE.SphereGeometry(0.215, 20, 12, 0, 7, 0, 1.5), shirt, [0, 1.13, 0]), box(0.26, 0.04, 0.18, shirt, [0, 1.12, 0.2], { r: 0.02 }),
    [-1, 1].map((k) => [put(new THREE.CapsuleGeometry(0.055, 0.26, 4, 10), "#e8b48c", [k * 0.19, 0.76, 0.14], { rx: 1.15 }), ball(0.035, "#20262d", [k * 0.075, 1.09, 0.185])]), box(0.3, 0.14, 0.12, "#ffd23f", [0, 0.68, 0.34], { r: 0.04 }), ball(0.07, "#ffffff", [0.1, 0.66, 0.42]), ball(0.055, "#ffffff", [-0.08, 0.65, 0.42]));
}
/** The arch over a bay. The brush under it is a part of its own, because it moves. */
const arch = (x, z, c) => [[-1, 1].map((k) => [box(0.24, HIGH, 0.16, c, [x, 0, z + k * (WIDE / 2 - 0.1)], { r: 0.05 }), box(0.34, 0.16, 0.2, "#ffffff", [x, 0, z + k * (WIDE / 2 - 0.1)], { r: 0.04 }), many(3, (i) => ball(0.05, "#e6edf3", [x + 0.14, 0.7 + i * 0.6, z + k * (WIDE / 2 - 0.2)]))]), box(0.34, 0.3, WIDE - 0.06, c, [x, HIGH, z], { r: 0.1 }), box(0.36, 0.08, WIDE - 0.3, "#ffffff", [x, HIGH + 0.11, z], { r: 0.03 }), many(5, (i) => tube(0.035, 0.06, 0.12, "#8a97a4", [x, HIGH - 0.12, z + (i - 2) * 0.42]))];
/** The soft roller that rides over a car. */
export function roller(c) { const g = group(many(9, (i) => put(new THREE.CylinderGeometry(0.27, 0.27, 0.205, 14), i % 2 ? "#ffffff" : c, [0, 0, (i - 4) * 0.2], { rx: Math.PI / 2 }))); return g; }
const drum = (x, z, c, y = 0) => [tube(0.3, 0.3, 0.78, c, [x, y, z]), tube(0.315, 0.315, 0.05, "#ffffff", [x, y + 0.24, z]), tube(0.315, 0.315, 0.05, "#ffffff", [x, y + 0.52, z]), tube(0.08, 0.08, 0.05, "#26303a", [x + 0.12, y + 0.78, z])];
/** The rubber duck on the roof: everybody finds the car wash by it. */
const duck = () => group(ball(1, "#ffd01f", [0, 0.75, 0], { s: [1.15, 0.82, 0.95] }), ball(0.6, "#ffd01f", [0.62, 1.75, 0]), ball(0.42, "#ffd01f", [-1.05, 1.1, 0], { s: [0.9, 0.7, 0.8] }), [-1, 1].map((k) => [ball(0.5, "#ffbf0a", [-0.15, 0.9, k * 0.82], { s: [1.15, 0.62, 0.36] }), ball(0.13, "#ffffff", [1.02, 1.95, k * 0.3]), ball(0.075, "#1c242c", [1.12, 1.96, k * 0.32])]), ball(0.26, "#ff7a1a", [1.24, 1.66, 0], { s: [1.1, 0.5, 1.1] }));
const bubbles = (r, n, [x, y, z], [w, h, d]) => many(n, () => ball(0.1 + r() * 0.26, mat(["#ffffff", "#d6f3ff", "#ffe3f0"][Math.floor(r() * 3)], { roughness: 0.15 }), [x + (r() - 0.5) * w, y + r() * h, z + (r() - 0.5) * d]));

/** The whole station. The camera looks from +x +z, so nothing high stands there. */
export function station(seed = 11) {
  const r = dice(seed), long = WIDE * 5, L = long / 2, X = -6.35, tile = (x, z, w, d, c, y = 0) => box(w, 0.02, d, c, [x, y - 0.02, z], { r: 0.004, shade: false });
  return group(
    box(60, 0.1, 60, "#86d45a", [0, -0.24, 0], { r: 0.01, shade: false }), box(17.6, 0.2, long + 5.2, "#e3eaf0", [-0.4, -0.23, -0.4], { r: 0.06, shade: false }), box(17, 0.12, long + 4.6, "#aeb9c4", [-0.4, -0.13, -0.4], { r: 0.03, shade: false }),
    // The street in front, where the customers come from.
    box(4.4, 0.05, 60, "#5f6a76", [11.2, -0.17, 0], { r: 0.01, shade: false }), many(18, (i) => box(0.14, 0.02, 1.1, "#ffd23f", [11.2, -0.12, -17 + i * 2], { r: 0.005, shade: false })),
    // Bays: blue and white tiles, a grate in the middle, and the number on a post at the nose.
    BAYS.map(([x, z], i) => { const c = TINTS[i % 5]; return [many(4, (a) => many(3, (b) => tile(x - 1.8 + a * 1.2, z - 0.86 + b * 0.86, 1.18, 0.84, (a + b) % 2 ? "#dff3fc" : "#bfe6f7"))), tile(x - 0.2, z, 3.2, 0.26, "#5b6b7a", 0.012), many(9, (k) => tile(x - 1.6 + k * 0.35, z, 0.05, 0.24, "#93a3b1", 0.022)), [-1, 1].map((k) => tile(x, z + k * (WIDE / 2 - 0.06), 5, 0.1, c, 0.02)), arch(x - 0.35, z, c), sign(i + 1, c, x + 2.32, z)]; }),
    // The house behind the rows: a glass office, the wall with the name, pumps and dryers.
    box(2.6, 3.5, long + 1.2, "#28a6e0", [X - 0.95, -0.03, 0], { r: 0.12 }), box(2.7, 0.7, long + 1.3, "#1467a8", [X - 0.95, -0.03, 0], { r: 0.06 }), box(3, 0.34, long + 1.7, "#ffd23f", [X - 0.95, 3.45, 0], { r: 0.1 }), many(22, (i) => box(0.05, 2.55, 0.1, "#1d92ca", [X + 0.37, 0.7, -L - 0.2 + i * 0.68], { r: 0.02 })),
    box(0.26, 1.7, 9.4, "#ffffff", [X + 0.55, 3.95, 0.4], { r: 0.12 }), letters("KINCLONG", 8.8, 1.4, "#ffffff", "#ff4f86", [X + 0.7, 4.8, 0.4], Math.PI / 2), [-3.4, 4.2].map((z) => tube(0.08, 0.08, 0.4, "#59636e", [X + 0.45, 3.7, z])), bubbles(r, 22, [X + 0.5, 3.8, -4.7], [0.9, 1.6, 1.4]), bubbles(r, 18, [X + 0.5, 3.8, 5.5], [0.9, 1.5, 1.2]),
    [-4.6, 0, 4.6].map((z) => [box(0.12, 1.9, 2.3, "#ffffff", [X + 0.4, 0.55, z], { r: 0.05 }), box(0.12, 1.6, 2.02, mat("#8fdcf7", { roughness: 0.12, metalness: 0.1 }), [X + 0.46, 0.7, z], { r: 0.03 }), box(0.14, 1.6, 0.07, "#ffffff", [X + 0.47, 0.7, z], { r: 0.02 })]),
    // The left end: the pump room with the duck, and the electricity meter.
    box(4.6, 2.5, 2, "#ff8a1c", [-3.4, -0.03, -L - 1.35], { r: 0.12 }), box(4.8, 0.28, 2.2, "#ffffff", [-3.4, 2.45, -L - 1.35], { r: 0.08 }), place(duck(), -3.4, 2.7, -L - 1.35, { s: 0.95, ry: -0.7 }), box(1.2, 1.8, 0.1, "#c4571a", [-4.6, 0, -L - 0.36], { r: 0.04 }), box(1.5, 0.9, 0.08, mat("#8fdcf7", { roughness: 0.12 }), [-2.7, 1, -L - 0.36], { r: 0.03 }),
    box(0.8, 1.35, 0.4, "#f4f7fa", [0, -0.03, -L - 0.75], { r: 0.06 }), tube(0.22, 0.22, 0.06, "#26303a", [0, 0.9, -L - 0.53], { rx: Math.PI / 2 }), tube(0.18, 0.18, 0.07, "#dff3fc", [0, 0.9, -L - 0.52], { rx: Math.PI / 2 }), flat(outline([[0.05, 0.22], [-0.12, -0.02], [0, -0.02], [-0.05, -0.24], [0.13, 0.03], [0.01, 0.03]]), 0.02, "#ffb31f", [0, 0.42, -L - 0.53]),
    ["#ff5f8a", "#2fb8e8", "#ffd23f", "#58c04a"].map((c, i) => drum(1.2 + i * 0.68, -L - 0.85, c)), drum(1.55, -L - 1.45, "#9a6be0"), drum(2.25, -L - 1.45, "#ff8a1c"),
    // Towels on a line, a bench for those who wait, plants, and flags along the back.
    [4.6, 7].map((x) => tube(0.05, 0.05, 1.5, "#8a97a4", [x, -0.03, -L - 1.2])), box(2.4, 0.04, 0.04, "#8a97a4", [5.8, 1.42, -L - 1.2], { r: 0.01 }), ["#ff5f8a", "#ffffff", "#2fb8e8", "#ffd23f"].map((c, i) => box(0.46, 0.7, 0.05, c, [4.95 + i * 0.56, 0.74, -L - 1.2], { r: 0.02 })),
    box(0.6, 0.12, 2.2, "#c98a4a", [7.4, 0.35, -L + 1.6], { r: 0.03 }), [-0.8, 0.8].map((k) => box(0.5, 0.4, 0.12, "#4a5358", [7.4, -0.03, -L + 1.6 + k], { r: 0.02 })), [[7.5, L + 1.2, 0.9], [7.5, -L - 1.6, 1], [-8.6, L + 2, 1.5], [-8.8, -L - 2.6, 1.6], [-4.8, -L - 3.6, 1.4], [3, -L - 3.8, 1.3], [-11, 2, 1.7], [-11.4, -4, 1.6]].map(([x, z, k]) => place(tree(r, k), x, -0.15, z)), [[7.6, 2.4], [7.6, -1.6], [-1, L + 1.6], [3.4, L + 1.7], [-5, L + 1.6], [6, -L - 3]].map(([x, z]) => place(bush(r, 0.85), x, -0.1, z)));
}
/** The number of a bay on a little post at its nose. */
const sign = (n, c, x, z) => { const at = z - WIDE / 2 + 0.34; return [tube(0.035, 0.035, 0.5, "#8a97a4", [x, 0, at]), box(0.1, 0.44, 0.5, c, [x, 0.42, at], { r: 0.05 }), letters(String(n), 0.4, 0.34, c, "#ffffff", [x + 0.054, 0.64, at], Math.PI / 2)]; };

/** One mesh for each material, so that a phone has a few dozen things to draw and not two thousand. */
export function melt(root) {
  root.updateMatrixWorld(true); const heaps = new Map(), turn = new THREE.Matrix3();
  root.traverse((m) => { if (!m.isMesh) return; const key = `${m.material.uuid} ${m.castShadow}`, h = heaps.get(key) ?? { material: m.material, cast: m.castShadow, n: 0, list: [] }, g = m.geometry; h.n += (g.index ?? g.attributes.position).count; h.list.push(m); heaps.set(key, h); });
  // Straight over the numbers: a phone stood still for seconds when every shape was copied, turned and joined on its own.
  const out = new THREE.Group(); for (const h of heaps.values()) {
    const P = new Float32Array(h.n * 3), N = new Float32Array(h.n * 3), U = new Float32Array(h.n * 2); let o = 0;
    for (const m of h.list) {
      const { position, normal, uv } = m.geometry.attributes, p = position.array, q = normal.array, u = uv.array, list = m.geometry.index?.array, n = list ? list.length : position.count, [a, b, c, , d, e, f, , i, j, k, , x0, y0, z0] = m.matrixWorld.elements, r = turn.getNormalMatrix(m.matrixWorld).elements;
      for (let t = 0; t < n; t++, o++) {
        const v = list ? list[t] : t, x = p[v * 3], y = p[v * 3 + 1], z = p[v * 3 + 2], nx = q[v * 3], ny = q[v * 3 + 1], nz = q[v * 3 + 2], w = o * 3, s = r[0] * nx + r[3] * ny + r[6] * nz, l = r[1] * nx + r[4] * ny + r[7] * nz, g = r[2] * nx + r[5] * ny + r[8] * nz, one = 1 / (Math.sqrt(s * s + l * l + g * g) || 1);
        P[w] = a * x + d * y + i * z + x0; P[w + 1] = b * x + e * y + j * z + y0; P[w + 2] = c * x + f * y + k * z + z0; N[w] = s * one; N[w + 1] = l * one; N[w + 2] = g * one; U[o * 2] = u[v * 2]; U[o * 2 + 1] = u[v * 2 + 1];
      }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.BufferAttribute(N, 3)); g.setAttribute("uv", new THREE.BufferAttribute(U, 2)); const m = new THREE.Mesh(g, h.material); m.castShadow = h.cast; m.receiveShadow = true; out.add(m);
  } return out;
}
/** The sun and the sky, the same for the picture and the live view. */
export function lights(scene, size = 2048) {
  const sun = new THREE.DirectionalLight("#fff1d6", 2.5), c = sun.shadow.camera; sun.position.set(12, 16, 8); sun.castShadow = true; sun.shadow.mapSize.set(size, size); Object.assign(c, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 50 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 4; scene.add(sun, new THREE.HemisphereLight("#eaf6ff", "#a8c890", 1.75)); return sun;
}
