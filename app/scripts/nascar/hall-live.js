// The team garage with the rack of cups, drawn by the graphics card of the player. Loaded only when somebody looks at a garage.
import * as THREE from "three";
import { drop, makeStand, stockSkin, wearLook } from "../cars/live.js";
import { detail, eye, ghost, layer, live } from "../cars/build.js";
import { viewFrom } from "../dealer/views.js";
import { sign, word } from "../school/live.js";
import { board, closeTo, cup, laid, paintOf, plateOf, room, spotOf, VIEWS } from "./hall.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
/** Throws when the browser has no WebGL. Then hall-soft.js draws the same garage.
 * @param {HTMLCanvasElement} canvas @param {{ color: string; name: string; calm?: boolean }} o */
export function createHall(canvas, { color, name, calm = false }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true }); renderer.autoClear = false; detail.value = 700; layer.value = 9; ghost.value = 0; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, 0.4, 160), trash = [], keep = (x) => (trash.push(x), x); scene.background = new THREE.Color("#dfe9f2"); const pm = new THREE.PMREMGenerator(renderer), env = keep(pm.fromScene(new RoomEnvironment(), 0.04).texture); pm.dispose();
  const sun = new THREE.DirectionalLight("#fff1d6", 2); sun.position.set(6, 13, 12); sun.target.position.set(2, 0, -2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 1024); Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 9, bottom: -9, near: 1, far: 40 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; scene.add(sun, sun.target, new THREE.HemisphereLight("#ffffff", "#c9b79a", 1.75));
  const matte = keep(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })), metal = keep(new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.82, roughness: 0.27, envMap: env, envMapIntensity: 0.95, side: THREE.DoubleSide }));
  const shell = room(color).mesh(matte); keep(shell.geometry); shell.castShadow = false; scene.add(shell);
  { const m = keep(sign(1024, 92, word(name.toUpperCase(), "#0b3a73", "#ffd23f"))); keep(m.map); const [x, y, z, w, h] = board, f = new THREE.Mesh(keep(new THREE.PlaneGeometry(w, h)), m); f.position.set(x, y, z + 0.04); scene.add(f); }
  let shown = [], cars = [], stand = new THREE.Group(), given = "", parked = ""; scene.add(stand); const empty = () => { stand.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); if (o.material !== metal) { o.material.map?.dispose(); o.material.dispose(); } } }); scene.remove(stand); stand = new THREE.Group(); scene.add(stand); }, clear = () => { for (const c of cars) { c.skin.dispose(); drop(c.own); } cars = []; };
  let gone = false, dirty = true, frames = 0, last = 0, moved = -1e9, away = 0, pose = { ...VIEWS.all }, to = { ...VIEWS.all }, zoom = 1, turned = 0, dip = 0; const lost = (e) => { e.preventDefault(); away = performance.now(); }, found = () => { away = 0; dirty = true; }; canvas.addEventListener("webglcontextlost", lost); canvas.addEventListener("webglcontextrestored", found);
  return {
    /** @param {{ view: "all" | "near" | "cars" | "cups"; cars: string[]; cups: (import("../../src/game/nascar.ts").Trophy | import("../../src/game/f1.ts").F1Trophy)[]; page?: number; words: (t: any) => string; pick?: string }} o `pick` is the key of one cup to look at from near by. */
    set({ view, cars: models, cups, page = 0, words, pick = "" }) {
      const key = JSON.stringify([cups, page, cups.map(words)]); if (key !== given) { given = key; empty(); shown = laid(cups, page); for (const c of shown) { const m = cup(c).mesh(metal); m.position.set(c.at[0], c.at[2], c.at[1]); m.name = c.key; stand.add(m); const p = plateOf(c), f = new THREE.Mesh(new THREE.PlaneGeometry(p.w, p.h), sign(384, Math.round((384 * p.h) / p.w), word(words(c), "#1c2029", "#ffd23f"))); f.position.set(p.x, p.y, p.z); stand.add(f); } }
      if (models.join() !== parked) { parked = models.join(); clear(); detail.value = 700; cars = models.map((model, i) => { const s = makeStand(model), own = new THREE.Scene(), g = new THREE.Group(), at = spotOf(i, models.length); g.add(s.all); own.add(g); s.all.position.x = -(s.ends[0] + s.ends[1]) / 2; g.position.set(at.x, 0.02, at.z); g.rotation.y = -at.h; return { s, own, g, look: { model, paint: paintOf(model), lift: 0 }, skin: stockSkin(model) }; }); }
      const c = shown.find((x) => x.key === pick), goal = c ? closeTo(c.at, c.big, pick) : view === "cars" && models.length === 1 ? VIEWS.car : VIEWS[view]; if (to.name !== goal.name) { to = { ...goal }; zoom = 1; turned = dip = 0; if (!frames || calm) pose = { ...to }; moved = last; } dirty = true;
    },
    look(t) {
      const w = canvas.clientWidth, h = canvas.clientHeight; if (gone || !w || !h) return; const dt = clamp((t - last) / 1000, 0, 0.1); last = t; const ratio = Math.min(2, Math.max(1, window.devicePixelRatio || 1)), W = Math.round(w * ratio), H = Math.round(h * ratio); if (canvas.width !== W || canvas.height !== H) { renderer.setSize(W, H, false); dirty = true; } if (!dirty && t - moved > 1500) return; dirty = false;
      const k = calm ? 1 : Math.min(1, dt * 5); for (const q of ["x", "y", "z", "yaw", "tilt", "wide"]) pose[q] += (to[q] - pose[q]) * k; const v = viewFrom(pose, w / h, turned, dip, zoom); cam.fov = v.fov; cam.aspect = w / h; cam.position.set(...v.at); cam.lookAt(...v.to); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
      renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.clear(); renderer.render(scene, cam); renderer.outputColorSpace = THREE.LinearSRGBColorSpace; live.whirl.value = 0;
      for (const c of [...cars].sort((a, b) => b.g.position.distanceTo(cam.position) - a.g.position.distanceTo(cam.position))) { wearLook(c.s, c.look); live.skin.value = c.skin; live.skinned.value = 1; c.g.updateMatrixWorld(); eye.copy(cam.position).sub(c.g.position).applyAxisAngle(new THREE.Vector3(0, 1, 0), 0).normalize(); renderer.render(c.own, cam); } canvas.dataset.frames = String(++frames);
    },
    drag(x, y) { turned = clamp(turned - x, -50, 50); dip = clamp(dip + y, -8, 34); dirty = true; }, zoom(k) { zoom = clamp(zoom * k, 0.8, 4); dirty = true; },
    get lost() { return !!away && performance.now() - away > 1000; },
    dispose() { gone = true; canvas.removeEventListener("webglcontextlost", lost); canvas.removeEventListener("webglcontextrestored", found); empty(); clear(); for (const x of trash) x.dispose(); live.skin.value = null; live.skinned.value = 0; renderer.dispose(); },
  };
}
