// The trucks of Nadh Truck in 3D: seven cabs from `trucks` in scripts/cars/models.js, built like every car of the game, and behind each what the renter needs, in the livery of the renter. Nadh Truck is only the name of the business, so it is on the warehouse and never on a truck. Photographed by render.mjs.
import * as THREE from "three";
import { crisp, eye, layer, live } from "../cars/build.js";
crisp.value = 2;
import { trucks } from "../cars/models.js";
import { bodyNames, truckBack, truckCab, truckFoot, truckPaint } from "./parts.js";
import { yard } from "./yard.js";

const W = 420, H = 411, SS = 3, WIDE = 4.75, MID = 1.62;
const canvas = (w, h) => { const o = document.createElement("canvas"); o.width = w; o.height = h; return o; };
const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, preserveDrawingBuffer: true, premultipliedAlpha: false }); renderer.setClearColor(0, 0); renderer.outputColorSpace = THREE.LinearSRGBColorSpace;

function camera() {
  const h = (WIDE * H) / W, t = THREE.MathUtils.degToRad(17), away = h / 2 / Math.tan(THREE.MathUtils.degToRad(10)), cam = new THREE.PerspectiveCamera(20, W / H, 0.1, 80);
  eye.set(0, Math.sin(t), Math.cos(t)); cam.position.copy(eye).multiplyScalar(away).add(new THREE.Vector3(0, MID, 0)); cam.lookAt(0, MID, 0); cam.updateMatrixWorld(); return cam;
}
/** Two sheets: a row for each truck, a column for what stands behind the cab. A renter with a livery has the cab painted too; the open beds keep the color of the truck. */
window.trucks = async () => {
  renderer.setSize(W * SS, H * SS, false); layer.value = 9; live.film.value.set(0, 0, 0, 0); live.skinned.value = 0;
  const ids = Object.keys(trucks), names = bodyNames, sheets = [names.slice(0, 6), names.slice(6)], drawn = sheets.map((l) => canvas(W * l.length, H * ids.length)), cam = camera();
  for (const [j, id] of ids.entries()) {
    const cab = truckCab(id), { mid, sh } = truckFoot(id);
    for (const [n, list] of sheets.entries()) for (const [i, name] of list.entries()) { truckPaint(id, name); const inner = new THREE.Group().add(cab, ...truckBack(id, name)); inner.position.x = -mid - 0.12; const car = new THREE.Group().add(inner), scene = new THREE.Scene().add(car, sh); car.rotation.y = -0.74; sh.rotation.set(-Math.PI / 2, 0, -0.74); sh.position.set(-0.12 * Math.cos(0.74), 0.002, -0.12 * Math.sin(0.74)); renderer.render(scene, cam); const x = drawn[n].getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(renderer.domElement, i * W, j * H, W, H); }
  }
  return { urls: drawn.map((o) => o.toDataURL("image/webp", 0.86)), book: { frame: [W, H], sheets, ids, wide: WIDE, foot: 0.5 + (MID * Math.cos(THREE.MathUtils.degToRad(17))) / ((WIDE * H) / W) } };
};
window.yard = () => yard();
window.ready = true;
