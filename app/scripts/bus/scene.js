// Every coach body in every livery, a sheet for each livery, seen from the left, where the doors are. Photographed by render.mjs.
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { eye } from "../cars/build.js";
import { yard } from "../trucks/yard.js";
import { bodies } from "./models.js";
import { makeBus } from "./parts.js";
import { terminal } from "./yard.js";

const W = 380, H = 336, SS = 2, WIDE = 5.35, MID = 1.3, COLS = 5;
window.cars = (livery, ev) => {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true, premultipliedAlpha: false }); renderer.setClearColor(0, 0); renderer.setSize(W * SS, H * SS, false);
  const h = (WIDE * H) / W, t = THREE.MathUtils.degToRad(17), away = h / 2 / Math.tan(THREE.MathUtils.degToRad(10)), cam = new THREE.PerspectiveCamera(20, W / H, 0.1, 80); eye.set(0, Math.sin(t), Math.cos(t)); cam.position.copy(eye).multiplyScalar(away).add(new THREE.Vector3(0, MID, 0)); cam.lookAt(0, MID, 0); cam.updateMatrixWorld();
  const maker = new THREE.PMREMGenerator(renderer), room = maker.fromScene(new RoomEnvironment(), 0.04).texture, sun = new THREE.DirectionalLight("#fff4de", 1.75); sun.position.set(-3, 9, 4.5);
  const ids = Object.keys(bodies), out = document.createElement("canvas"); out.width = W * COLS; out.height = H * Math.ceil(ids.length / COLS); const g = out.getContext("2d"); g.imageSmoothingQuality = "high";
  for (const [i, id] of ids.entries()) { const { car, sh } = makeBus(id, livery, "01", ev), turn = Math.PI + 0.72, scene = new THREE.Scene(); car.rotation.y = turn; sh.rotation.set(-Math.PI / 2, 0, turn); scene.environment = room; scene.environmentIntensity = 0.42; scene.add(new THREE.HemisphereLight("#eaf5ff", "#9ab487", 0.7), sun, car, sh); renderer.render(scene, cam); g.drawImage(renderer.domElement, (i % COLS) * W, Math.floor(i / COLS) * H, W, H); }
  return { url: out.toDataURL("image/webp", 0.86), frame: [W, H], cols: COLS, ids, wide: WIDE, foot: 0.5 + (MID * Math.cos(t)) / h };
};
window.yard = () => yard(terminal);
window.ready = true;
