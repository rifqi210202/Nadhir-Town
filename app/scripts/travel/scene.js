// The vans of the travel office in 3D, and the long road from Jakarta to Bandung under them. Photographed by render.mjs.
// The vans are built like every car of the game (scripts/cars), only with another shape from `vans` in models.js.
import * as THREE from "three";
import { crisp, eye, layer, live } from "../cars/build.js";
crisp.value = 2;
import { vans } from "../cars/models.js";
import { makeVan } from "./parts.js";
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
/** All vans on one sheet: a row for each, a column for each view. */
window.vans = async () => {
  renderer.setSize(W * SS, H * SS, false); layer.value = 9; live.paint.value.set(0.985, 0.985, 0.97); live.film.value.set(0, 0, 0, 0); live.skinned.value = 1;
  const ids = Object.keys(vans), names = Object.keys(views), sheet = canvas(W * names.length, H * ids.length), x = sheet.getContext("2d"), one = canvas(W, H), y = one.getContext("2d"); x.imageSmoothingQuality = y.imageSmoothingQuality = "high"; const at = {};
  for (const [j, id] of ids.entries()) {
    const c = vans[id], { car, sh, skin } = makeVan(id), scene = new THREE.Scene().add(car, sh); live.skin.value = skin;
    for (const [i, name] of names.entries()) { const v = views[name]; car.rotation.y = v.turn; sh.rotation.set(-Math.PI / 2, 0, v.turn); renderer.render(scene, camera(v)); x.drawImage(renderer.domElement, i * W, j * H, W, H); }
    at[id] = { ends: c.ends.map((v) => Math.round(v * 1000) / 1000) };
  }
  const ground = H / 2 + (MID * Math.cos(THREE.MathUtils.degToRad(9)) * W) / WIDE;
  return { url: sheet.toDataURL("image/webp", 0.9), book: { frame: [W, H], views: names, ids, metre: W / WIDE, ground: Math.round(ground), ends: Object.fromEntries(ids.map((id) => [id, at[id].ends])) } };
};
window.route = () => route();
window.ready = true;
