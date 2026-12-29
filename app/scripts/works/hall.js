// The business garage: a hall with three places for the trucks, vans and ambulances of the player. The game puts their pictures on the places.
import * as THREE from "three";
import { ball, box, group, mat, place, put, tube } from "../towns/toys.js";

const W = 1680, H = 800, N = 20, many = (n, f) => Array.from({ length: n }, (_, i) => f(i)), PLACES = [-5.3, 0, 5.3], FRONT = 3;
const letters = (text, w, h, back, ink, [x, y, z]) => { const o = document.createElement("canvas"); o.width = 1024; o.height = Math.round((1024 * h) / w); const g = o.getContext("2d"); g.fillStyle = back; g.fillRect(0, 0, o.width, o.height); g.fillStyle = ink; g.font = `900 ${o.height * 0.74}px Baloo, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, o.width / 2, o.height * 0.54, o.width * 0.94); const t = new THREE.CanvasTexture(o); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 })); m.position.set(x, y, z); return m; };
const wheel = (x, y, z, r = 0.42) => [put(new THREE.TorusGeometry(r * 0.72, r * 0.3, 16, 36), "#26303a", [x, y, z], { rx: Math.PI / 2 }), tube(r * 0.42, r * 0.42, 0.1, "#cfd8e0", [x, y - 0.05, z])];
const chest = (x, z) => [box(1.5, 1.35, 0.7, "#e8402c", [x, 0.12, z], { r: 0.06 }), many(4, (i) => [box(1.36, 0.26, 0.06, "#c92f1f", [x, 0.2 + i * 0.31, z + 0.36], { r: 0.02 }), box(0.6, 0.05, 0.06, "#eef3f7", [x, 0.33 + i * 0.31, z + 0.41], { r: 0.02 })]), box(1.6, 0.08, 0.8, "#26303a", [x, 1.47, z], { r: 0.02 }), ball(0.1, "#ffc823", [x - 0.4, 1.62, z]), box(0.5, 0.2, 0.3, "#1f8be0", [x + 0.2, 1.55, z], { r: 0.04 })];
function world() {
  const T = 1.6;
  return [box(34, 0.1, 24, "#dbe3ea", [0, -0.1, 4], { r: 0.01, shade: false }), many(20, (i) => many(8, (j) => ((i + j) % 2 ? box(T, 0.02, T, "#b9c6d2", [(i - 9.5) * T, 0, -3 + j * T], { r: 0.004, shade: false }) : null))),
    // The places, each with a yellow frame and its number.
    PLACES.map((x, i) => [box(4.9, 0.02, 4.5, "#7c8a97", [x, 0.012, FRONT], { r: 0.01, shade: false }), [-2.25, 2.25].map((k) => box(4.9, 0.02, 0.14, "#ffd23f", [x, 0.03, FRONT + k], { r: 0.005, shade: false })), [-2.45, 2.45].map((k) => box(0.14, 0.02, 4.6, "#ffd23f", [x + k, 0.03, FRONT], { r: 0.005, shade: false }))]),
    // The back wall: brick below, a blue band, white above, two doors and a window between.
    box(34, 9, 0.4, "#f7f3e8", [0, 0, -4.6], { r: 0.02 }), many(8, (j) => many(26, (i) => box(1.24, 0.27, 0.1, ["#cf5a3c", "#d96a48", "#c44f34"][(i * 7 + j * 5) % 3], [-16.2 + i * 1.3 + (j % 2 ? 0.65 : 0), 0.02 + j * 0.31, -4.36], { r: 0.03 }))), box(34, 0.24, 0.24, "#0b3a73", [0, 2.5, -4.36], { r: 0.04 }),
    [-6.7, 6.7].map((x) => [box(5.2, 4.3, 0.2, "#0b3a73", [x, 0, -4.3], { r: 0.05 }), many(13, (i) => box(4.7, 0.29, 0.16, i % 2 ? "#e6edf3" : "#cfdae3", [x, 0.05 + i * 0.31, -4.18], { r: 0.04 })), [-0.8, 0.8].map((k) => box(0.9, 0.42, 0.18, mat("#8fd6f5", { roughness: 0.2 }), [x + k, 2.9, -4.12], { r: 0.05 }))]),
    box(6.6, 1.35, 0.3, "#0b3a73", [0, 4.4, -4.2], { r: 0.14 }), box(6.8, 1.55, 0.2, "#ffc823", [0, 4.3, -4.28], { r: 0.16 }), letters("GARASI USAHA", 6, 1.05, "#0b3a73", "#ffffff", [0, 5.07, -4.03]),
    // Tools on a board, a chest, tires, cones and cans.
    box(3.2, 1.5, 0.12, "#a9713f", [0, 2.7, -4.18], { r: 0.04 }), many(6, (i) => box(0.09, 0.5 + (i % 3) * 0.2, 0.08, i % 2 ? "#dfe7ee" : "#e8402c", [-1.25 + i * 0.5, 2.95, -4.08], { r: 0.03 })), many(6, (i) => (i % 2 ? tube(0.14, 0.14, 0.08, "#dfe7ee", [-1.25 + i * 0.5, 2.88, -4.06]) : ball(0.1, "#ffc823", [-1.25 + i * 0.5, 2.92, -4.06]))),
    chest(0, -3.6), [[-1.9, 3], [-2.75, 2]].map(([x, n]) => many(n, (i) => wheel(x, 0.14 + i * 0.27, -3.5))), [[1.7, "#1f8be0"], [2.35, "#58b947"]].map(([x, c]) => [tube(0.3, 0.3, 0.8, c, [x, 0, -3.6]), tube(0.32, 0.32, 0.06, "#ffffff", [x, 0.36, -3.6])]),
    [[-9.4, 5.6], [9.4, 5.6], [-9.6, -2.8], [9.6, -2.8]].map(([x, z]) => [box(0.6, 0.06, 0.6, "#ff8a1c", [x, 0, z], { r: 0.02 }), tube(0.07, 0.23, 0.75, "#ff8a1c", [x, 0.06, z]), tube(0.13, 0.17, 0.18, "#ffffff", [x, 0.36, z])]),
    [-10.4, 10.4].map((x) => [box(0.6, 8, 0.6, "#ffc823", [x, 0, -3.9], { r: 0.06 }), many(6, (i) => box(0.62, 0.3, 0.62, "#26303a", [x, 0.2 + i * 0.6, -3.9], { r: 0.04 }))]), PLACES.map((x) => [tube(0.03, 0.03, 2, "#26303a", [x, 6.9, -1.6]), tube(0.2, 0.7, 0.45, "#0b3a73", [x, 6.5, -1.6]), ball(0.26, mat("#fff3c4", { emissive: "#fff3c4", emissiveIntensity: 0.9 }), [x, 6.48, -1.6])])];
}
/** Many pictures with the sun and the camera moved a hair each time, added up, as in scripts/trucks/yard.js. */
window.hall = () => {
  const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true }); renderer.setSize(W, H, false); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; const scene = new THREE.Scene(); scene.background = new THREE.Color("#f7f3e8"); scene.add(group(world()));
  const light = (c, p) => { const l = new THREE.DirectionalLight(c, p), k = l.shadow; l.castShadow = true; k.mapSize.set(4096, 2048); Object.assign(k.camera, { left: -20, right: 20, top: 14, bottom: -14, near: 1, far: 90 }); k.bias = -0.0006; k.normalBias = 0.03; l.target.position.set(0, 1, 0); scene.add(l, l.target); return l; };
  const sun = light("#fff1d0", 2.3), dome = light("#e8f3ff", 1.3), cam = new THREE.PerspectiveCamera(17, W / H, 1, 160); scene.add(new THREE.HemisphereLight("#f4f8ff", "#b9b0a0", 1.3)); cam.position.set(0, 11.5, 33); cam.lookAt(0, 2.35, 0); cam.updateMatrixWorld();
  const seen = (x) => { const v = new THREE.Vector3(x, 0.03, FRONT).project(cam); return [(v.x + 1) / 2, (1 - v.y) / 2]; }, places = PLACES.map(seen), metre = seen(1)[0] - 0.5, sum = new Float32Array(W * H * 4), one = new Uint8Array(W * H * 4), gl = renderer.getContext();
  for (let i = 0; i < N; i++) { const a = i * 2.39996, d = Math.sqrt((i + 0.5) / N), up = 1 - 0.7 * ((i * 0.618) % 1), q = Math.sqrt(1 - up * up) * 30; sun.position.set(-9 + Math.cos(a) * d * 2.4, 22 + Math.sin(a) * d * 2.4, 17); dome.position.set(Math.cos(a) * q, up * 30, Math.abs(Math.sin(a)) * q); cam.setViewOffset(W, H, ((i * 0.7549) % 1) - 0.5, ((i * 0.5698) % 1) - 0.5, W, H); renderer.render(scene, cam); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, one); for (let k = 0; k < one.length; k++) sum[k] += one[k]; }
  const out = document.createElement("canvas"); out.width = W; out.height = H; const x = out.getContext("2d"), img = x.createImageData(W, H), row = W * 4;
  for (let y = 0; y < H; y++) for (let i = 0; i < row; i += 4) { const at = y * row + i, to = (H - 1 - y) * row + i; for (const k of [0, 1, 2]) { const v = Math.min(1, sum[at + k] / (255 * N)); img.data[to + k] = 255 * (v + 0.4 * (v * v * (3 - 2 * v) - v)); } img.data[to + 3] = 255; }
  x.putImageData(img, 0, 0); return { url: out.toDataURL("image/webp", 0.86), size: [W, H], places, metre };
};
window.ready = true;
