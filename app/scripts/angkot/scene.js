// The nineteen angkots on one sheet, seen from their left, where the open door is. Photographed by render.mjs.
import * as THREE from "three";
import { crisp, eye, layer, live } from "../cars/build.js";
crisp.value = 2;
import { yard } from "../trucks/yard.js";
import { angkots } from "./models.js";
import { angkotPaint, makeAngkot } from "./parts.js";
import { terminal } from "./yard.js";

const W = 420, H = 384, SS = 3, WIDE = 4.1, MID = 1.16, COLS = 5;
/** Side by side: nineteen pictures of the same size, so a small one looks small. */
window.cars = () => {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, preserveDrawingBuffer: true, premultipliedAlpha: false }); renderer.setClearColor(0, 0); renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.setSize(W * SS, H * SS, false); layer.value = 9; live.film.value.set(0, 0, 0, 0); live.skinned.value = 0;
  const h = (WIDE * H) / W, t = THREE.MathUtils.degToRad(17), away = h / 2 / Math.tan(THREE.MathUtils.degToRad(10)), cam = new THREE.PerspectiveCamera(20, W / H, 0.1, 80); eye.set(0, Math.sin(t), Math.cos(t)); cam.position.copy(eye).multiplyScalar(away).add(new THREE.Vector3(0, MID, 0)); cam.lookAt(0, MID, 0); cam.updateMatrixWorld();
  const ids = Object.keys(angkots), out = document.createElement("canvas"); out.width = W * COLS; out.height = H * Math.ceil(ids.length / COLS); const g = out.getContext("2d"); g.imageSmoothingQuality = "high";
  for (const [i, id] of ids.entries()) { const { car, sh } = makeAngkot(id), turn = Math.PI + 0.74; angkotPaint(id); car.rotation.y = turn; sh.rotation.set(-Math.PI / 2, 0, turn); renderer.render(new THREE.Scene().add(car, sh), cam); g.drawImage(renderer.domElement, (i % COLS) * W, Math.floor(i / COLS) * H, W, H); }
  return { url: out.toDataURL("image/webp", 0.88), frame: [W, H], cols: COLS, ids, wide: WIDE, foot: 0.5 + (MID * Math.cos(t)) / h };
};
window.yard = () => yard(terminal);
window.ready = true;
