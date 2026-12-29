// The six ambulances of the hospital in 3D, from the first Colt L300 to the Alphard, and the yard they wait in. Photographed by render.mjs.
// They are built like every car of the game (scripts/cars) from `ambulances` in models.js; here they get their livery and the lights on the roof.
import * as THREE from "three";
import { build, colored, eye, layer, live, place, shadow, softBox, spanOf } from "../cars/build.js";
import { ambulances } from "../cars/models.js";
import { yard } from "./yard.js";

const W = 640, H = 560, SS = 3, WIDE = 3.5, MID = 0.92, RED = "#e0261c", BLUE = "#1f63c4";
const canvas = (w, h) => { const o = document.createElement("canvas"); o.width = w; o.height = h; return o; };
const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, preserveDrawingBuffer: true, premultipliedAlpha: false }); renderer.setClearColor(0, 0); renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
/** `show` is the picture on the cards. `front` stands in the yard, seen a little from above. */
const views = { show: { turn: -0.74, tilt: 14 }, front: { turn: -1.12, tilt: 20 } };
function camera(v) {
  const h = (WIDE * H) / W, t = THREE.MathUtils.degToRad(v.tilt), away = h / 2 / Math.tan(THREE.MathUtils.degToRad(10)), cam = new THREE.PerspectiveCamera(20, W / H, 0.1, 60);
  eye.set(0, Math.sin(t), Math.cos(t)); cam.position.copy(eye).multiplyScalar(away).add(new THREE.Vector3(0, MID, 0)); cam.lookAt(0, MID, 0); cam.updateMatrixWorld(); return cam;
}
/** The livery on the places of `panelAt` in build.js: a red band with a blue line along both sides, the name, a blue star, and AMBULANCE in mirror writing on the hood, as other drivers read it in their mirror. */
function coat(c, id) {
  const S = 2080, o = canvas(S, 1600), g = o.getContext("2d"), [a, b, sill, roof] = spanOf(c), long = b - a, tall = roof - sill, y = (m) => ((roof - m) / tall) * 480, squeeze = 1280 / long / (480 / tall);
  const star = (x, at, r) => { g.save(); g.translate(x, at); g.scale(squeeze, 1); for (const [c2, k, w] of [["#ffffff", 1.16, 0.32], [BLUE, 1, 0.2]]) { g.fillStyle = c2; for (let i = 0; i < 3; i++) { g.rotate(Math.PI / 3); g.fillRect(-r * w, -r * k, r * w * 2, r * k * 2); } } g.restore(); };
  const word = (text, x, at, size, fill, sx = 1) => { g.save(); g.translate(x, at); g.scale(sx, 1); g.fillStyle = fill; g.font = `900 ${size}px Baloo, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 0, 0); g.restore(); };
  const belt = c.cabin.belt;
  for (const i of [0, 1]) {
    g.save(); g.beginPath(); g.rect(0, i * 480, 1280, 480); g.clip(); g.translate(0, i * 480);
    g.fillStyle = RED; g.fillRect(0, y(belt - 0.33), 1280, y(belt - 0.51) - y(belt - 0.33)); g.fillStyle = BLUE; g.fillRect(0, y(belt - 0.535), 1280, y(belt - 0.575) - y(belt - 0.535));
    word("AMBULANCE", 640, y(belt - (id === "alphard" ? 0.18 : 0.165)), id === "alphard" ? 40 : 46, RED, squeeze); g.restore();
  }
  // From above: x runs to the nose. Everybody on the hood reads it from the front.
  g.save(); g.beginPath(); g.rect(0, 960, 1280, 640); g.clip(); const nose = c.cabin.roof.at(-1)[0], hood = b - nose, X = (m) => ((m - a) / long) * 1280;
  if (id !== "l300") { g.save(); g.translate(X(nose + hood * (hood > 0.3 ? 0.42 : 0.5)), 960 + 320); g.rotate(-Math.PI / 2); g.scale(-0.8, Math.min(1.35, hood * 3.4 + (id === "granmax" ? 0 : 0.2))); g.fillStyle = RED; g.font = "900 78px Baloo, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("AMBULANCE", 0, 0); g.restore(); }
  star(X((a + c.cabin.roof.at(-3)[0]) / 2 - 0.1), 960 + 320, 90); g.restore();
  // The nose and the tail.
  g.fillStyle = RED; g.fillRect(1280, 480 + y(belt - 0.33), 800, y(belt - 0.51) - y(belt - 0.33)); g.fillStyle = BLUE; g.fillRect(1280, 480 + y(belt - 0.535), 800, y(belt - 0.575) - y(belt - 0.535)); word("AMBULANCE", 1680, 480 + y(belt - 0.18), 54, RED, 1.2);
  if (id === "l300") { g.save(); g.translate(1680, y(belt - 0.2)); g.scale(-1.35, 1); g.fillStyle = RED; g.font = "900 56px Baloo, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("AMBULANCE", 0, 0); g.restore(); }
  const t = new THREE.CanvasTexture(o); t.flipY = false; t.premultiplyAlpha = true; t.anisotropy = 8; return t;
}
/** The bar of lights over the driver: blue on the left, red on the right, and a horn in the middle. The later cars have a lower one. */
function lights(c, id) {
  const k = c.cabin.roof, top = Math.max(...k.map((q) => q[1])), x = k.findLast((q) => q[1] > top - 0.06)[0] - 0.12, y = top + c.crown, low = id === "alphard" || id === "starex" || id === "hiace", h = low ? 0.1 : 0.14, d = 0.22;
  const g = new THREE.Group().add(place(softBox(d + 0.02, 0.05, 1.02, 0.02), colored(0.16, 0.18, 0.2, 0.4), x, y + 0.02), place(softBox(d, h, 0.4, 0.035), colored(0.1, 0.36, 0.95, 0.9), x, y + 0.05 + h / 2, -0.3), place(softBox(d, h, 0.4, 0.035), colored(0.95, 0.12, 0.1, 0.9), x, y + 0.05 + h / 2, 0.3), place(softBox(d * 0.9, h * 0.8, 0.2, 0.02), colored(0.93, 0.95, 0.97, 0.6), x, y + 0.05 + h * 0.4));
  const back = k.find((q) => q[1] > top - 0.06)[0] + 0.12; for (const s of [-1, 1]) g.add(place(softBox(0.12, 0.09, 0.16, 0.03), s > 0 ? colored(0.95, 0.12, 0.1, 0.9) : colored(0.1, 0.36, 0.95, 0.9), back, y - 0.015, s * 0.3)); return g;
}
/** All six on one sheet: a row for each, a column for each view. */
window.cars = async () => {
  renderer.setSize(W * SS, H * SS, false); layer.value = 9; live.paint.value.set(0.985, 0.985, 0.98); live.film.value.set(0, 0, 0, 0); live.skinned.value = 1;
  const ids = Object.keys(ambulances), names = Object.keys(views), sheet = canvas(W * names.length, H * ids.length), x = sheet.getContext("2d"); x.imageSmoothingQuality = "high";
  for (const [j, id] of ids.entries()) {
    const c = ambulances[id], car = build(c).add(lights(c, id)), sh = shadow(c), scene = new THREE.Scene().add(car, sh); live.skin.value = coat(c, id);
    for (const [i, name] of names.entries()) { const v = views[name]; car.rotation.y = v.turn; sh.rotation.set(-Math.PI / 2, 0, v.turn); renderer.render(scene, camera(v)); x.drawImage(renderer.domElement, i * W, j * H, W, H); }
  }
  return { url: sheet.toDataURL("image/webp", 0.88), book: { frame: [W, H], views: names, ids } };
};
window.yard = () => yard();
window.ready = true;
