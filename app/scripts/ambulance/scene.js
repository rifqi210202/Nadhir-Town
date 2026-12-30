// The six ambulances of the hospital in 3D, from the first Colt L300 to the Alphard, and the yard they wait in. Photographed by render.mjs.
// They are built like every car of the game (scripts/cars) from `ambulances` in models.js; here they get their livery and the lights on the roof.
import * as THREE from "three";
import { crisp, eye, layer, live } from "../cars/build.js";
crisp.value = 2;
import { ambulances } from "../cars/models.js";
import { makeAmbulance } from "./parts.js";
import { yard } from "./yard.js";

const W = 640, H = 560, SS = 3, WIDE = 3.5, MID = 0.92;
const canvas = (w, h) => { const o = document.createElement("canvas"); o.width = w; o.height = h; return o; };
const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, preserveDrawingBuffer: true, premultipliedAlpha: false }); renderer.setClearColor(0, 0); renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
/** `show` is the picture on the cards. `front` stands in the yard, seen a little from above. */
const views = { show: { turn: -0.74, tilt: 14 }, front: { turn: -1.12, tilt: 20 } };
function camera(v) {
  const h = (WIDE * H) / W, t = THREE.MathUtils.degToRad(v.tilt), away = h / 2 / Math.tan(THREE.MathUtils.degToRad(10)), cam = new THREE.PerspectiveCamera(20, W / H, 0.1, 60);
  eye.set(0, Math.sin(t), Math.cos(t)); cam.position.copy(eye).multiplyScalar(away).add(new THREE.Vector3(0, MID, 0)); cam.lookAt(0, MID, 0); cam.updateMatrixWorld(); return cam;
}
/** All six on one sheet: a row for each, a column for each view. */
window.cars = async () => {
  renderer.setSize(W * SS, H * SS, false); layer.value = 9; live.paint.value.set(0.985, 0.985, 0.98); live.film.value.set(0, 0, 0, 0); live.skinned.value = 1;
  const ids = Object.keys(ambulances), names = Object.keys(views), sheet = canvas(W * names.length, H * ids.length), x = sheet.getContext("2d"); x.imageSmoothingQuality = "high";
  for (const [j, id] of ids.entries()) {
    const { car, sh, skin } = makeAmbulance(id), scene = new THREE.Scene().add(car, sh); live.skin.value = skin;
    for (const [i, name] of names.entries()) { const v = views[name]; car.rotation.y = v.turn; sh.rotation.set(-Math.PI / 2, 0, v.turn); renderer.render(scene, camera(v)); x.drawImage(renderer.domElement, i * W, j * H, W, H); }
  }
  return { url: sheet.toDataURL("image/webp", 0.88), book: { frame: [W, H], views: names, ids } };
};
window.yard = () => yard();
window.ready = true;
