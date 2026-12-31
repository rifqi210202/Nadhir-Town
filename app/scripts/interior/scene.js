// The pictures of the interior shop: the room for browsers without WebGL, taken with the camera of the "front" pictures of the cars, and one sheet with every part in every material.
import * as THREE from "three";
import { mirror, studio } from "../audio/gear.js";
import { cart, light } from "../audio/parts.js";
import { KINDS, piece } from "./parts.js";
import { BAYS, cartAt, shop, TINTS } from "./room.js";

const W = 1680, H = 1080, SS = 2, METRE = 84, MID = [0.49, 0.6], TILT = Math.PI / 6;
const start = (w, h, alpha) => { const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, alpha }); r.setSize(w, h, false); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; return r; }, sheet = (w, h) => { const o = document.createElement("canvas"); o.width = w; o.height = h; const g = o.getContext("2d"); g.imageSmoothingQuality = "high"; return [o, g]; };
window.room = () => {
  const renderer = start(W * SS, H * SS), scene = new THREE.Scene(); scene.background = new THREE.Color("#86d45a"); scene.environment = mirror(renderer); scene.environmentIntensity = 0.35; scene.add(shop()); BAYS.forEach((_, i) => { const m = cart(TINTS[i]), [x, z] = cartAt(i); m.position.set(x, 0.02, z); scene.add(m); }); light(scene, 4096);
  const cam = new THREE.OrthographicCamera((-W * MID[0]) / METRE, (W * (1 - MID[0])) / METRE, (H * MID[1]) / METRE, (-H * (1 - MID[1])) / METRE, 0.1, 120), f = Math.cos(TILT) * 50 * Math.SQRT1_2; cam.position.set(f, Math.sin(TILT) * 50, f); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(); renderer.render(scene, cam);
  const [o, g] = sheet(W, H); g.drawImage(renderer.domElement, 0, 0, W, H); renderer.dispose();
  return { url: o.toDataURL("image/webp", 0.86) };
};
/** Rows are the kinds, columns the materials. What a material is not made for stays empty. */
window.pieces = (list, S = 220) => {
  const renderer = start(S * 2, S * 2, true), shine = mirror(renderer), [o, g] = sheet(S * list.length, S * KINDS.length), cam = new THREE.PerspectiveCamera(22, 1, 0.5, 20);
  KINDS.forEach((k, y) => list.forEach((b, x) => { if (!b.makes.includes(k)) return; const scene = new THREE.Scene(); scene.environment = shine; scene.environmentIntensity = 0.6; studio(scene, 2048); const m = piece(k, b); scene.add(m); m.rotation.y = -0.5; m.updateMatrixWorld(true); const q = new THREE.Box3().setFromObject(m), c = q.getCenter(new THREE.Vector3()), s = q.getSize(new THREE.Vector3()), d = Math.max(s.x, s.y * 1.12, s.z) * 2.95; cam.position.set(c.x, c.y + Math.sin(0.4) * d, c.z + Math.cos(0.4) * d); cam.lookAt(c.x, c.y, c.z); cam.updateMatrixWorld(); renderer.render(scene, cam); g.drawImage(renderer.domElement, x * S, y * S, S, S); }));
  renderer.dispose(); return { url: o.toDataURL("image/webp", 0.88), kinds: KINDS };
};
window.ready = true;
