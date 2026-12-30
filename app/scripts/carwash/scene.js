// The picture of the car wash for the shop window and for browsers without WebGL, taken with the camera of the "front" pictures of the cars, so those stand right in the bays.
import * as THREE from "three";
import { BAYS, lights, station } from "./parts.js";

const W = 1680, H = 1080, SS = 2, METRE = 69, MID = [0.5, 0.575], TILT = Math.PI / 6;
window.station = () => {
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setSize(W * SS, H * SS, false); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(); scene.background = new THREE.Color("#86d45a"); scene.add(station()); lights(scene, 4096);
  const cam = new THREE.OrthographicCamera((-W * MID[0]) / METRE, (W * (1 - MID[0])) / METRE, (H * MID[1]) / METRE, (-H * (1 - MID[1])) / METRE, 0.1, 120), f = Math.cos(TILT) * 50 * Math.SQRT1_2; cam.position.set(f, Math.sin(TILT) * 50, f); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(); renderer.render(scene, cam);
  const o = document.createElement("canvas"); o.width = W; o.height = H; const g = o.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(renderer.domElement, 0, 0, W, H);
  return { url: o.toDataURL("image/webp", 0.86), size: [W, H], metre: METRE / W, bays: BAYS.map(([x, z]) => { const v = new THREE.Vector3(x, 0, z).project(cam); return [(v.x + 1) / 2, (1 - v.y) / 2]; }) };
};
window.ready = true;
