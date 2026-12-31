// The picture of the AC shop for the shop window and for browsers without WebGL, taken with the camera of the "front" pictures of the cars, so those stand right in the bays. And one sheet with all the tools.
import * as THREE from "three";
import { mirror, studio } from "../audio/gear.js";
import { BAYS, lights, station } from "./parts.js";
import { KINDS, tool } from "./tools.js";

const W = 1800, H = 1290, SS = 2, METRE = 48, MID = [0.5, 0.585], TILT = Math.PI / 6;
const maker = (w, h, alpha) => { const r = new THREE.WebGLRenderer({ antialias: true, alpha, preserveDrawingBuffer: true }); r.setSize(w, h, false); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; return r; };
window.station = () => {
  const renderer = maker(W * SS, H * SS), scene = new THREE.Scene(); scene.background = new THREE.Color("#8ed65f"); scene.add(station()); lights(scene, 4096);
  const cam = new THREE.OrthographicCamera((-W * MID[0]) / METRE, (W * (1 - MID[0])) / METRE, (H * MID[1]) / METRE, (-H * (1 - MID[1])) / METRE, 0.1, 160), f = Math.cos(TILT) * 70 * Math.SQRT1_2; cam.position.set(f, Math.sin(TILT) * 70, f); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(); renderer.render(scene, cam);
  const o = document.createElement("canvas"); o.width = W; o.height = H; const g = o.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(renderer.domElement, 0, 0, W, H);
  return { url: o.toDataURL("image/webp", 0.86), size: [W, H], metre: METRE / W, bays: BAYS.map(([x, z]) => { const v = new THREE.Vector3(x, 0, z).project(cam); return [(v.x + 1) / 2, (1 - v.y) / 2]; }) };
};
/** Every tool in a square of its own, in one row of six and one of five. */
window.tools = () => {
  const S = 220, renderer = maker(S * 2, S * 2, true), scene = new THREE.Scene(); studio(scene, 2048); scene.environment = mirror(renderer); scene.environmentIntensity = 0.55; const o = document.createElement("canvas"); o.width = S * 6; o.height = S * 2; const g = o.getContext("2d"); g.imageSmoothingQuality = "high";
  KINDS.forEach((k, i) => { const m = tool(k), b = new THREE.Box3().setFromObject(m), mid = b.getCenter(new THREE.Vector3()), size = b.getSize(new THREE.Vector3()), half = Math.max(size.y * 0.62 + size.z * 0.14, size.x * 0.56 + size.z * 0.2), cam = new THREE.OrthographicCamera(-half, half, half, -half, 0.1, 40); m.position.sub(mid); scene.add(m); cam.position.set(3.2, 3.2, 8); cam.lookAt(0, 0, 0); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(scene, cam); g.drawImage(renderer.domElement, (i % 6) * S, Math.floor(i / 6) * S, S, S); scene.remove(m); });
  return { url: o.toDataURL("image/webp", 0.92) };
};
window.ready = true;
