// The hospital with three parking places in front of it, seen a little from above. The game puts the pictures of the ambulances on the places.
import * as THREE from "three";
import { ball, box, bush, cloud, dice, group, lamp, land, mat, place, put, shop, tower, tree, tube } from "../towns/toys.js";

const W = 1680, H = 760, N = 24, many = (n, f) => Array.from({ length: n }, (_, i) => f(i)), PLACES = [-5.4, 0, 5.4], FRONT = 3.4;
/** A star with six arms, the sign of the hospital. */
const star = (x, y, z, r, c, w = 0.4) => [0, 1, 2].map((i) => put(new THREE.BoxGeometry(r * w, r * 2, 0.1), c, [x, y, z], { rz: (i * Math.PI) / 3 }));
const letters = (text, w, h, back, ink, [x, y, z]) => { const o = document.createElement("canvas"); o.width = 1024; o.height = Math.round((1024 * h) / w); const g = o.getContext("2d"); g.fillStyle = back; g.fillRect(0, 0, o.width, o.height); g.fillStyle = ink; g.font = `900 ${o.height * 0.74}px Baloo, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, o.width / 2, o.height * 0.54, o.width * 0.94); const t = new THREE.CanvasTexture(o); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 })); m.position.set(x, y, z); return m; };
function world(r) {
  const glass = mat("#8fd6f5", { roughness: 0.2, metalness: 0.1 }), row = (x0, x1, n, y, z) => many(n, (i) => { const w = (x1 - x0) / n; return [box(w * 0.74, 0.74, 0.1, "#ffffff", [x0 + w * (i + 0.5), y - 0.05, z], { r: 0.03 }), box(w * 0.62, 0.62, 0.12, glass, [x0 + w * (i + 0.5), y, z + 0.02], { r: 0.03 })]; });
  return [land(110, 70, "#86cf5c", () => 0, { at: [0, 0, -20], n: 60 }),
    // The street in front, the yard with its three places, and the way in.
    box(90, 0.05, 3, "#59636e", [0, 0, 9.4], { r: 0.01, shade: false }), many(40, (i) => box(0.9, 0.02, 0.12, "#ffd23f", [-30 + i * 1.6, 0.045, 9.3], { r: 0.005, shade: false })), box(20, 0.08, 9.4, "#dfe7ee", [0, 0, 2.6], { r: 0.03 }), box(19.5, 0.1, 9, "#7d8894", [0, 0, 2.8], { r: 0.03 }),
    PLACES.map((x) => [[-2.2, 2.2].map((k) => box(0.12, 0.02, 4.6, "#ffffff", [x + k, 0.095, FRONT], { r: 0.005, shade: false })), box(4.5, 0.02, 0.12, "#ffffff", [x, 0.095, FRONT - 2.3], { r: 0.005, shade: false }), [0, 1, 2].map((i) => put(new THREE.BoxGeometry(0.42, 0.012, 2.2), "#e0261c", [x, 0.112, FRONT], { ry: (i * Math.PI) / 3, shade: false }))]),
    // The main building, two wings, and the red and blue bands.
    box(9, 7, 4, "#fbfdff", [0, 0, -5.4], { r: 0.1 }), box(9.3, 0.3, 4.3, "#1f63c4", [0, 7, -5.4], { r: 0.06 }), box(6.4, 4.4, 3.6, "#f3f8fc", [-7.5, 0, -5.4], { r: 0.1 }), box(6.4, 4.4, 3.6, "#f3f8fc", [7.5, 0, -5.4], { r: 0.1 }), [-7.5, 7.5].map((x) => [box(6.6, 0.26, 3.8, "#e0261c", [x, 4.4, -5.4], { r: 0.05 })]),
    row(-4.2, 4.2, 6, 4.1, -3.42), row(-4.2, -1.4, 2, 5.5, -3.42), row(1.4, 4.2, 2, 5.5, -3.42), [-7.5, 7.5].map((x) => [row(x - 2.9, x + 2.9, 4, 3.0, -3.62), row(x - 2.9, x + 2.9, 4, 1.3, -3.62)]),
    box(2.3, 2.3, 0.14, "#1f63c4", [0, 5.0 - 0.1, -3.4], { r: 0.2 }), star(0, 6.05, -3.28, 0.92, "#ffffff"),
    letters("RUMAH SAKIT GEMBUL", 7.4, 0.86, "#ffffff", "#e0261c", [0, 3.42, -1.88]), box(8, 0.24, 2.6, "#e0261c", [0, 2.62, -2.6], { r: 0.05 }), box(7.7, 1.02, 0.2, "#ffffff", [0, 2.9, -2.0], { r: 0.05 }), [-3.6, 3.6].map((x) => tube(0.11, 0.11, 2.64, "#dfe7ee", [x, 0.08, -1.6])), box(4.4, 2.2, 0.1, glass, [0, 0.1, -3.4], { r: 0.04 }), [-1.1, 0, 1.1].map((x) => box(0.1, 2.2, 0.14, "#ffffff", [x, 0.1, -3.38], { r: 0.02 })),
    // Up on the roof: a round place for a helicopter, and a red light.
    tube(1.7, 1.7, 0.14, "#59636e", [0.4, 7.3, -5.4]), tube(1.45, 1.45, 0.16, "#ffd23f", [0.4, 7.3, -5.4]), tube(1.3, 1.3, 0.18, "#59636e", [0.4, 7.3, -5.4]), tube(0.05, 0.05, 1.1, "#c3ccd4", [-3.6, 7.3, -5.4]), ball(0.16, "#ff4a3a", [-3.6, 8.5, -5.4]),
    [[-10.4, -0.6, 1], [10.4, -0.6, 1], [-12.6, 3.6, 1.15], [12.6, 3.4, 1.1], [-13.4, -4, 1.3], [13.4, -4.4, 1.3]].map(([x, z, k]) => place(tree(r, k), x, 0, z)), [[-8.8, -2.6], [-6.4, -2.6], [6.4, -2.6], [8.8, -2.6], [-10.6, 6.6], [10.6, 6.6]].map(([x, z]) => place(bush(r, 0.8), x, 0, z)), [-9.6, 9.6].map((x) => lamp(x, 1.8, 0, 3)),
    [[-17, -11, 3, 8, "#ffb38f"], [-13, -15, 3, 11, "#7fb0ea"], [-6, -17, 3.2, 12, "#8fd6c8"], [6.4, -17, 3, 13, "#b79ae8"], [12.6, -14, 3, 10, "#ffd98f"], [17.4, -11, 3, 8.4, "#7fb0ea"]].map(([x, z, w, h, c]) => place(tower(r, w, h, w, c), x, 0, z)), place(shop(r, 2.4, 2.2, "#ffd9a0", "#e8402c"), -16.4, 0, -2), place(shop(r, 2.4, 2.2, "#c6efcf", "#58b947"), 16.4, 0, -2),
    [[-9.6, 13, -24, 1.3], [10, 14, -26, 1.5]].map(([x, y, z, k]) => place(cloud(r, k), x, y, z))];
}
/** Many pictures with the sun and the camera moved a hair each time, added up, as in scripts/travel/route.js. */
export function yard() {
  const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true }); renderer.setSize(W, H, false); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(), o = document.createElement("canvas"); o.width = 4; o.height = 256; const g = o.getContext("2d"), s = g.createLinearGradient(0, 0, 0, 256); ["#2f9bea", "#9fdcfb", "#eefaff"].forEach((c, i) => s.addColorStop([0, 0.32, 0.5][i], c)); g.fillStyle = s; g.fillRect(0, 0, 4, 256); scene.background = new THREE.CanvasTexture(o); scene.background.colorSpace = THREE.SRGBColorSpace; scene.fog = new THREE.Fog("#d4effb", 50, 120);
  scene.add(group(world(dice(23)))); const light = (c, p) => { const l = new THREE.DirectionalLight(c, p), k = l.shadow; l.castShadow = true; k.mapSize.set(4096, 2048); Object.assign(k.camera, { left: -24, right: 24, top: 17, bottom: -17, near: 1, far: 90 }); k.bias = -0.0006; k.normalBias = 0.03; l.target.position.set(0, 1, -3); scene.add(l, l.target); return l; };
  const sun = light("#fff1d0", 2.9), dome = light("#cfeaff", 1.2), cam = new THREE.PerspectiveCamera(17, W / H, 1, 160); scene.add(new THREE.HemisphereLight("#cfeaff", "#8fbf6a", 1.2)); cam.position.set(0, 15.5, 42); cam.lookAt(0, 2.7, 0); cam.updateMatrixWorld();
  /** Where the middle of every place lies in the picture, and how wide a metre is there, in parts of its size. */
  const seen = (x) => { const v = new THREE.Vector3(x, 0.1, FRONT).project(cam); return [(v.x + 1) / 2, (1 - v.y) / 2]; }, places = PLACES.map(seen), metre = seen(1)[0] - 0.5;
  const sum = new Float32Array(W * H * 4), one = new Uint8Array(W * H * 4), gl = renderer.getContext();
  for (let i = 0; i < N; i++) { const a = i * 2.39996, d = Math.sqrt((i + 0.5) / N), up = 1 - 0.8 * ((i * 0.618) % 1), q = Math.sqrt(1 - up * up) * 30; sun.position.set(-14 + Math.cos(a) * d * 1.7, 22 + Math.sin(a) * d * 1.7, 16); dome.position.set(Math.cos(a) * q, up * 30, Math.sin(a) * q); cam.setViewOffset(W, H, ((i * 0.7549) % 1) - 0.5, ((i * 0.5698) % 1) - 0.5, W, H); renderer.render(scene, cam); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, one); for (let k = 0; k < one.length; k++) sum[k] += one[k]; }
  const out = document.createElement("canvas"); out.width = W; out.height = H; const x = out.getContext("2d"), img = x.createImageData(W, H), row = W * 4;
  for (let y = 0; y < H; y++) for (let i = 0; i < row; i += 4) { const at = y * row + i, to = (H - 1 - y) * row + i, p = [0, 1, 2].map((k) => { const v = Math.min(1, sum[at + k] / (255 * N)); return v + 0.5 * (v * v * (3 - 2 * v) - v) + 0.025; }), grey = p[0] * 0.3 + p[1] * 0.59 + p[2] * 0.11; for (const k of [0, 1, 2]) img.data[to + k] = 255 * (grey + (p[k] - grey) * 1.12); img.data[to + 3] = 255; }
  x.putImageData(img, 0, 0); return { url: out.toDataURL("image/webp", 0.86), size: [W, H], places, metre };
}
