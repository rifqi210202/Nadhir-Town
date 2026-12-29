// The vans of the travel office in 3D, and the long road from Jakarta to Bandung under them. Photographed by render.mjs.
// The vans are built like every car of the game (scripts/cars), only with another shape from `vans` in models.js.
import * as THREE from "three";
import { build, eye, layer, live, shadow, spanOf } from "../cars/build.js";
import { vans } from "../cars/models.js";
import { route } from "./route.js";

const W = 800, H = 640, SS = 3, WIDE = 3.7, MID = 0.86;
const canvas = (w, h) => { const o = document.createElement("canvas"); o.width = w; o.height = h; return o; };
const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, preserveDrawingBuffer: true, premultipliedAlpha: false }); renderer.setClearColor(0, 0); renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
/** `show` is the picture for the office, the other two drive along the road: to the right and to the left. */
const views = { show: { turn: -0.74, tilt: 14, lens: 20 }, right: { turn: 0, tilt: 9 }, left: { turn: Math.PI, tilt: 9 } };
function camera(v) {
  const h = (WIDE * H) / W, t = THREE.MathUtils.degToRad(v.tilt), away = v.lens ? h / 2 / Math.tan(THREE.MathUtils.degToRad(v.lens / 2)) : 20, cam = v.lens ? new THREE.PerspectiveCamera(v.lens, W / H, 0.1, 60) : new THREE.OrthographicCamera(-WIDE / 2, WIDE / 2, h / 2, -h / 2, 0.1, 60);
  eye.set(0, Math.sin(t), Math.cos(t)); cam.position.copy(eye).multiplyScalar(away).add(new THREE.Vector3(0, MID, 0)); cam.lookAt(0, MID, 0); cam.updateMatrixWorld(); return cam;
}
/** The paint of the company on the places of a livery, see `panelAt` in build.js: both sides, the roof, the nose and the tail. Both sides can be read. */
function coat(c, main, second) {
  const S = 2080, o = canvas(S, 1600), g = o.getContext("2d"), [a, b, sill, roof] = spanOf(c), side = [0, 1].map((i) => [0, i * 480, 1280, 480]), y = (m) => ((roof - m) / (roof - sill)) * 480, long = b - a;
  for (const [i, [x, top, w, h]] of side.entries()) {
    g.save(); g.beginPath(); g.rect(x, top, w, h); g.clip(); g.translate(x, top); g.save(); if (i) { g.translate(w, 0); g.scale(-1, 1); }   // the shapes point to the nose, on both sides
    const sweep = (low, high, back, lean, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(-10, y(low)); g.lineTo(w * back, y(low)); g.bezierCurveTo(w * (back + 0.12), y(low), w * (back + 0.16), y(high), w * (back + lean), y(high)); g.lineTo(w + 10, y(high)); g.lineTo(w + 10, y(high) + 26); g.lineTo(w * (back + lean), y(high) + 26); g.bezierCurveTo(w * (back + 0.24), y(high) + 30, w * (back + 0.2), y(0), w * back, y(-0.4)); g.lineTo(-10, y(-0.4)); g.fill(); };
    sweep(0.66, 0.36, 0.3, 0.44, second); sweep(0.59, 0.3, 0.26, 0.44, main); g.restore();
    g.translate(w * (i ? 0.53 : 0.47), y(c.cabin.belt - 0.13)); g.scale(1280 / long / (480 / (roof - sill)), 1); g.fillStyle = main; g.font = "900 44px Baloo, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("GEMBUL TRAVEL", 0, 0); g.restore();
  }
  g.fillStyle = main; g.fillRect(1280, y(0.44), 800, 480 - y(0.44)); g.fillRect(1280, 480 + y(0.6), 800, 480 - y(0.6)); g.fillStyle = second; g.fillRect(1280, 480 + y(0.6) - 26, 800, 26);
  const t = new THREE.CanvasTexture(o); t.flipY = false; t.premultiplyAlpha = true; t.anisotropy = 8; return t;
}
/** All vans on one sheet: a row for each, a column for each view. */
window.vans = async () => {
  renderer.setSize(W * SS, H * SS, false); layer.value = 9; live.paint.value.set(0.985, 0.985, 0.97); live.film.value.set(0, 0, 0, 0); live.skinned.value = 1;
  const ids = Object.keys(vans), names = Object.keys(views), sheet = canvas(W * names.length, H * ids.length), x = sheet.getContext("2d"), one = canvas(W, H), y = one.getContext("2d"); x.imageSmoothingQuality = y.imageSmoothingQuality = "high"; const at = {};
  for (const [j, id] of ids.entries()) {
    const c = vans[id], car = build(c), sh = shadow(c), scene = new THREE.Scene().add(car, sh); live.skin.value = coat(c, "#0f7f8c", "#ff9a1f");
    for (const [i, name] of names.entries()) { const v = views[name]; car.rotation.y = v.turn; sh.rotation.set(-Math.PI / 2, 0, v.turn); renderer.render(scene, camera(v)); x.drawImage(renderer.domElement, i * W, j * H, W, H); }
    at[id] = { ends: c.ends.map((v) => Math.round(v * 1000) / 1000) };
  }
  const ground = H / 2 + (MID * Math.cos(THREE.MathUtils.degToRad(9)) * W) / WIDE;
  return { url: sheet.toDataURL("image/webp", 0.9), book: { frame: [W, H], views: names, ids, metre: W / WIDE, ground: Math.round(ground), ends: Object.fromEntries(ids.map((id) => [id, at[id].ends])) } };
};
window.route = () => route();
window.ready = true;
