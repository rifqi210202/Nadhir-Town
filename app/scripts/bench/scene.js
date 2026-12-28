// Pictures of the engine bench for render.mjs: every part for the box, and every engine bare and whole.
import * as THREE from "three";
import { stage, table } from "./live.js";
import { buildEngine, specs, stray } from "./parts.js";
const SS = 3, renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, preserveDrawingBuffer: true, premultipliedAlpha: false }); renderer.setClearColor(0, 0);
const { scene } = stage(renderer, 2048), order = ["crank", "pistons", "pan", "head", "cams", "belt", "plugs", "cover", "intake", "exhaust", "fan"], odd = ["duck", "donut", "mug"];
/** Looks from the front corner, and fits the thing into the picture. */
function shoot(g, w, h, yaw = -34, tilt = 26, room = 1.06) {
  scene.add(g); g.updateMatrixWorld(true); const ball = new THREE.Box3().setFromObject(g).getCenter(new THREE.Vector3()), cam = new THREE.PerspectiveCamera(20, w / h, 0.1, 80), a = THREE.MathUtils.degToRad(-yaw), t = THREE.MathUtils.degToRad(tilt), dir = new THREE.Vector3(Math.sin(a) * Math.cos(t), Math.sin(t), Math.cos(a) * Math.cos(t)), v = new THREE.Vector3(); let away = 4;
  for (let k = 0; k < 7; k++) { cam.position.copy(ball).addScaledVector(dir, away); cam.lookAt(ball); cam.updateMatrixWorld(); let l = 9, r = -9, b = 9, u = -9; g.traverse((o) => { const p = o.visible && o.geometry?.attributes.position; if (p) for (let i = 0; i < p.count; i += 3) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld).project(cam); l = Math.min(l, v.x); r = Math.max(r, v.x); b = Math.min(b, v.y); u = Math.max(u, v.y); } });
    const up = new THREE.Vector3(0, 1, 0).applyQuaternion(cam.quaternion), side = new THREE.Vector3(1, 0, 0).applyQuaternion(cam.quaternion), half = away * Math.tan(THREE.MathUtils.degToRad(10)); ball.addScaledVector(side, ((l + r) / 2) * half * cam.aspect).addScaledVector(up, ((b + u) / 2) * half); away *= (Math.max(r - l, u - b) / 2) * room; }
  cam.position.copy(ball).addScaledVector(dir, away); cam.lookAt(ball); renderer.setSize(w * SS, h * SS, false); renderer.render(scene, cam); scene.remove(g); return renderer.domElement;
}
const sheet = (w, h, nx, ny) => { const c = document.createElement("canvas"); c.width = w * nx; c.height = h * ny; const x = c.getContext("2d"); x.imageSmoothingQuality = "high"; return { c, put: (o, i, j) => x.drawImage(o, i * w, j * h, w, h) }; };
/** A row for each engine: its eleven parts, then the three strays. */
window.partSheet = () => { const S = 150, s = sheet(S, S, 14, 5); Object.keys(specs).forEach((id, j) => { const e = buildEngine(id); order.forEach((p, i) => s.put(shoot(e.parts[p], S, S, p === "belt" || p === "fan" ? -58 : -34), i, j)); odd.forEach((p, i) => s.put(shoot(stray(p), S, S, p === "mug" ? 20 : -40), 11 + i, j)); }); return s.c.toDataURL("image/webp", 0.88); };
/** Two rows: the bare block, and the whole engine. */
window.engineSheet = () => { const W = 440, H = 340, s = sheet(W, H, 5, 2); Object.keys(specs).forEach((id, i) => { const e = buildEngine(id), stand = table(e), g = new THREE.Group(); g.add(stand, e.body); s.put(shoot(g, W, H, -28, 24), i, 0); g.add(...Object.values(e.parts)); s.put(shoot(g, W, H, -28, 24), i, 1); }); return s.c.toDataURL("image/webp", 0.9); };
window.look = (id, on, yaw, tilt, w, h) => { const e = buildEngine(id), g = new THREE.Group(); g.add(table(e), e.body, ...on.map((p) => e.parts[p])); return shoot(g, w, h, yaw, tilt).toDataURL("image/jpeg", 0.85); };
window.ready = true;
