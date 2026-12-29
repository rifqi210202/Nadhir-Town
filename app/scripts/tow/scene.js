// The tow trucks in 3D, and the street where a car broke down. Photographed by render.mjs with the camera of the "front" pictures of the
// cars (scene.js in scripts/cars), so a car from public/cars fits in between. The nose of everything points to +x, and metres are metres.
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { box, bush, dice, group, hut, lamp, place, tree } from "../towns/toys.js";
import { HOOK, truck } from "./parts.js";

/** Metres in the picture, and dots per metre. `HOOK` is where the nose of a towed car goes, `ORIGIN` where the middle of the truck stands in the picture. */
const M = [6.9, 4.9], DPM = 165, SS = 3, MID = [4.75, 3.42];
const W = Math.round(M[0] * DPM), H = Math.round(M[1] * DPM), TILT = Math.PI / 6;
const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, preserveDrawingBuffer: true, premultipliedAlpha: false }); renderer.setClearColor(0, 0); renderer.setSize(W * SS, H * SS, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const room = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;

function light(scene) {
  scene.environment = room; scene.environmentIntensity = 0.42; scene.add(new THREE.HemisphereLight("#eaf5ff", "#9ab487", 0.7));
  const sun = new THREE.DirectionalLight("#fff4de", 1.75), c = sun.shadow.camera; sun.position.set(-3, 9, 4.5); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); Object.assign(c, { left: -9, right: 9, top: 9, bottom: -9, near: 0.5, far: 30 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; sun.shadow.radius = 5; scene.add(sun);
}
/** One metre is `DPM` dots, and the truck stands at MID. */
function shoot(scene) {
  const cam = new THREE.OrthographicCamera(-MID[0], M[0] - MID[0], MID[1], MID[1] - M[1], 0.1, 90); cam.position.set(0, Math.sin(TILT) * 40, Math.cos(TILT) * 40); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(); renderer.render(scene, cam);
  const o = document.createElement("canvas"); o.width = W; o.height = H; const x = o.getContext("2d", { willReadFrequently: true }); x.imageSmoothingQuality = "high"; x.drawImage(renderer.domElement, 0, 0, W, H); return o;
}
const turned = (...list) => { const g = group(...list); g.rotation.y = -Math.PI / 4; return g; };

/** The street without anybody on it. */
window.street = () => {
  const r = dice(7), scene = new THREE.Scene(); light(scene); const strip = (z, d, c, y, h = 0.1) => box(40, h, d, c, [0, y - h, z], { r: 0.01, shade: false });
  const dash = Array.from({ length: 20 }, (_, i) => box(0.7, 0.02, 0.1, "#ffd23f", [-12 + i * 1.3, -0.012, 1.45], { r: 0.005, shade: false }));
  scene.add(turned(box(40, 0.1, 40, "#7cc84a", [0, -0.13, 0], { r: 0.01, shade: false }), strip(0.55, 3.9, "#66717d", 0), dash, strip(-1.5, 0.22, "#eef3f7", 0.09), strip(-2.2, 1.2, "#cfd6dc", 0.07), Array.from({ length: 30 }, (_, i) => box(0.03, 0.02, 1.2, "#b3bcc5", [-14 + i, 0.057, -2.2], { r: 0.004, shade: false })), strip(2.6, 0.22, "#eef3f7", 0.09), strip(3.3, 1.2, "#cfd6dc", 0.07),
    place(hut("#ffe2b8", "#e8553c", { w: 2, h: 1.3 }), -1.1, 0, -4.7, { s: 1 }), place(hut("#d6ecff", "#3b7fd0", { w: 1.8, h: 1.2 }), 2.3, 0, -4.9, {}), [[-3.4, -3.5, 0.8], [0.6, -3.7, 0.75], [4.2, -3.6, 0.9], [-5.3, -4.4, 1]].map(([x, z, k]) => place(tree(r, k), x, 0, z, { s: k })), [[-2.4, -3.2], [1.4, -3.3], [3.2, -3.2]].map(([x, z]) => place(bush(r, 0.7), x, 0, z)), lamp(-0.2, -1.9, 0.05, 2.1)));
  return shoot(scene).toDataURL("image/webp", 0.88);
};
/** All trucks on one sheet: a row for the free hook and a row for a car behind. Everything is cut to the same box. */
window.trucks = (paints) => {
  const list = [false, true].flatMap((towing) => paints.map((p, i) => { const scene = new THREE.Scene(); light(scene); const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: 0.36 })); floor.receiveShadow = true; scene.add(floor, turned(truck(i + 1, p, towing))); return shoot(scene); }));
  let l = W, t = H, r = 0, b = 0; for (const o of list) { const d = o.getContext("2d").getImageData(0, 0, W, H).data; for (let y = 0, i = 3; y < H; y++) for (let x = 0; x < W; x++, i += 4) if (d[i] > 6) { l = Math.min(l, x); r = Math.max(r, x + 1); t = Math.min(t, y); b = Math.max(b, y + 1); } }
  const w = r - l, h = b - t, sheet = document.createElement("canvas"); sheet.width = w * paints.length; sheet.height = h * 2; const x = sheet.getContext("2d"); list.forEach((o, i) => x.drawImage(o, l, t, w, h, (i % paints.length) * w, Math.floor(i / paints.length) * h, w, h));
  return { url: sheet.toDataURL("image/webp", 0.9), book: { frame: [W, H], box: [l, t, w, h], metre: DPM, mid: MID.map((v) => Math.round(v * DPM)), hook: HOOK } };
};
window.ready = true;
