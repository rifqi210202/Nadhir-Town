// The AC shop while it works: the bays of parts.js, the real vehicles of the customers in them - cars, vans, trucks, angkots and coaches - and the tools, hoses, cold air and workers around them.
// Drawn by the graphics card of the player and loaded only when the shop is opened.
import * as THREE from "three";
import { drop, makeStand, wearLook } from "../cars/live.js";
import { detail, eye, ghost, layer, live } from "../cars/build.js";
import { mirror } from "../audio/gear.js";
import { melt, rename, worker } from "../carwash/parts.js";
import { group, place } from "../towns/toys.js";
import { makeWork } from "../works/models.js";
import { BAYS, lights, PITCH, ROWS, SHIRTS, station } from "./parts.js";
import { cylinder, hose, tool } from "./tools.js";

const DROPS = 34, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), dice = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
/** What happens at a part of the service from 0 to 1: the old gas comes out, the work itself, the vacuum and the new gas, and cold air at last. */
export const stageOf = (p) => (p >= 1 ? "done" : p < 0.2 ? "drain" : p < 0.65 ? "work" : p < 0.85 ? "fill" : "cold");

/** Throws when the browser has no WebGL.
 * @param {HTMLCanvasElement} canvas
 * @param {{ calm?: boolean; onView?: (spots: { x: number; y: number }[]) => void }} [o] `onView` gets the place over every bay, as parts of the picture, whenever the camera moved. */
export function createAcShop(canvas, { calm = false, onView } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true }); renderer.autoClear = false; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true; detail.value = 420; layer.value = 9; ghost.value = 0; live.whirl.value = 0;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(20, 1, 1, 240), trash = [], keep = (x) => (trash.push(x), x); scene.background = new THREE.Color("#8ed65f"); const room = keep(mirror(renderer));
  const raw = station(), ground = melt(raw); raw.traverse((m) => m.geometry?.dispose()); scene.add(ground); lights(scene, 4096);
  // What moves is lit by the same sun, and is drawn after the vehicles.
  const front = new THREE.Scene(); lights(front).castShadow = false; front.environment = room; front.environmentIntensity = 0.35;
  const cold = keep(new THREE.MeshBasicMaterial({ color: "#c9f3ff", transparent: true, opacity: 0.7, depthWrite: false })), ice = keep(new THREE.MeshBasicMaterial({ color: "#ffffff" })), gone0 = keep(new THREE.MeshBasicMaterial({ color: "#eaf2f8", transparent: true, opacity: 0.55, depthWrite: false })), puff = keep(new THREE.IcosahedronGeometry(1, 1)), star = keep(new THREE.OctahedronGeometry(1, 0)), at = new THREE.Object3D();
  const bays = BAYS.map(() => null); let list = [], ratio = Math.min(2, window.devicePixelRatio || 1), slow = 0, last = 0, w = 0, h = 0, yaw = 0, tilt = 32, zoom = 1, side = 0, row = 0, view = "", drawn = 0, drawnAt = -9999, dirty = true, gone = false, built = false;

  /** A vehicle with everything that belongs to its service. */
  function bring(c) {
    const [x, z] = BAYS[c.bay - 1], own = new THREE.Scene(), r = dice(c.bay * 7919 + c.v.length * 31 + (c.id % 977)); let s = null, made = null;
    if (c.look) { made = makeWork(c.look); made.all.position.set(x, 0.03, z); own.add(made.all); if (made.lit) { lights(own).castShadow = false; own.environment = room; own.environmentIntensity = 0.5; } } else { s = makeStand(c.v); s.all.position.set(x - (s.ends[0] + s.ends[1]) / 2, 0.03, z); own.add(s.all); }
    own.updateMatrixWorld(true); const box = new THREE.Box3(); (s ? s.up : made.all).traverse((m) => { if (m.isMesh && m.visible && !m.material.transparent) { m.geometry.computeBoundingBox(); box.union(m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld)); } });
    const nose = Math.min(box.max.x, x + 2.5), top = Math.min(box.max.y, 2.8), half = Math.min(1.05, (box.max.z - box.min.z) / 2), e = z + half;
    // The machine and a bottle stand next to the nose, and what this service needs in front of it.
    const kit = group(place(tool("machine"), nose - 0.75, 0, e + 0.42, { s: 0.68, ry: 0.5 }), place(cylinder(c.gas === "R1234yf" ? "#e8402c" : "#35b558"), nose - 1.3, 0, e + 0.36, { s: 0.8 }), c.tool !== "machine" && place(tool(c.tool), nose + 0.5, 0, z + 0.25, { s: c.tool === "hoist" ? 0.8 : 0.74, ry: Math.PI / 2 - 0.35 }),
      ["#1f7fe0", "#e8402c"].map((k, i) => hose([[nose - 0.95 + i * 0.36, 0.55, e + 0.36], [nose - 0.7 + i * 0.4, 0.2, e + 0.12 + i * 0.1], [nose - 0.1 + i * 0.14, 0.3, e - 0.1], [nose - 0.02, 0.5, z + 0.32 - i * 0.2]], k, 0.03)));
    const still = melt(kit), men = Array.from({ length: c.crew }, (_, i) => melt(worker(SHIRTS[(c.bay + i * 2) % SHIRTS.length]))), air = new THREE.InstancedMesh(puff, cold, DROPS), old = new THREE.InstancedMesh(puff, gone0, 9), glints = new THREE.InstancedMesh(star, ice, 7), all = new THREE.Group().add(still, ...men, air, old, glints); kit.traverse((m) => m.geometry?.dispose());
    for (const m of [air, old, glints]) m.frustumCulled = false; for (const m of [still, ...men]) m.traverse((q) => { q.castShadow = false; q.receiveShadow = false; }); front.add(all);
    return { id: c.id, c, s, made, own, still, men, air, old, glints, group: all, nose, tail: Math.max(box.min.x, x - 2.5), top, half, x, z, falls: Array.from({ length: DROPS }, () => [r(), r() * 2 - 1, r()]) };
  }
  function leave(i) { const b = bays[i]; if (!b) return; front.remove(b.group); for (const m of [b.still, ...b.men]) m.traverse((q) => q.geometry?.dispose()); for (const m of [b.air, b.old, b.glints]) m.dispose(); if (b.made?.skin && live.skin.value === b.made.skin) live.skin.value = null; b.made?.skin?.dispose?.(); b.own.environment = null; drop(b.own); bays[i] = null; dirty = true; }
  const set = (m, i, x, y, z, a, b = a, c = a) => { at.position.set(x, y, z); at.scale.set(a, b, c); at.rotation.set(0, 0, 0); at.updateMatrix(); m.setMatrixAt(i, at.matrix); };

  function play(b, now) {
    const c = b.c, t = calm ? 0 : now / 1000, p = clamp((now - c.start) / (c.end - c.start), 0, 1), stage = stageOf(p), long = b.nose - b.tail, e = b.z + b.half;
    // Cold air rolls out of the windows and sinks, and a bit of old gas leaves at the machine.
    b.air.visible = stage === "cold" || stage === "done"; if (b.air.visible) { b.falls.forEach(([u, v, q], i) => { const f = (q + t * 0.32) % 1, k = v > -0.2 ? 1 : -1; set(b.air, i, b.tail + long * (0.2 + u * 0.55), b.top * 0.62 - f * b.top * 0.5 + 0.06, b.z + k * (b.half * 0.92 + f * 0.62), 0.045 + 0.13 * Math.sin(f * Math.PI)); }); b.air.instanceMatrix.needsUpdate = true; }
    b.old.visible = stage === "drain" || stage === "fill"; if (b.old.visible) { for (let i = 0; i < 9; i++) { const f = (i / 9 + t * 0.4) % 1; set(b.old, i, b.nose - 0.75 + Math.sin(i * 2.3) * 0.12, 1 + f * 0.8, e + 0.42, 0.03 + f * 0.12); } b.old.instanceMatrix.needsUpdate = true; }
    // One works at the nose, one at the machine, one at the other side. When it is done they wave.
    b.men.forEach((m, i) => { const bob = calm ? 0 : Math.sin(t * 5 + i + c.bay), off = stage === "done", [x, z, ry] = i === 0 ? [b.nose + 0.48, b.z - 0.5, -Math.PI / 2] : i === 1 ? [b.nose - 1.05, e + 0.98, Math.PI] : [b.nose - 1.5, b.z - b.half - 0.42, 0]; m.position.set(x + (off ? 0 : Math.sin(t * 0.7 + i * 2 + c.bay) * 0.12), Math.abs(bob) * (off ? 0.09 : 0.035) + 0.02, z); m.rotation.y = off ? 0.8 : ry + bob * 0.2; });
    b.glints.visible = b.air.visible; if (b.glints.visible) { for (let i = 0; i < 7; i++) { const [u, v] = b.falls[i], k = calm ? 0.09 : Math.max(0, Math.sin(t * 2 + i * 1.7)) * 0.14; set(b.glints, i, b.tail + long * u, b.top + 0.15 + (i % 3) * 0.12, b.z + v * b.half, k * 0.4, k, k * 0.4); } b.glints.instanceMatrix.needsUpdate = true; }
  }
  const lost = (e) => e.preventDefault(), back = () => { renderer.shadowMap.needsUpdate = true; dirty = true; }; canvas.addEventListener("webglcontextlost", lost); canvas.addEventListener("webglcontextrestored", back);
  const resize = () => { const a = canvas.clientWidth, b = canvas.clientHeight; if (!a || !b) return false; if (a !== w || b !== h || renderer.getPixelRatio() !== ratio) { w = a; h = b; renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); dirty = true; } return true; };
  const look = () => {
    const a = THREE.MathUtils.degToRad(45 + yaw), t = THREE.MathUtils.degToRad(tilt), high = (row ? Math.max(8.2, (17 * h) / w) : Math.max(22.5, (33 * h) / w)) / zoom, away = high / 2 / Math.tan(THREE.MathUtils.degToRad(10)), mid = new THREE.Vector3(row ? ((ROWS + 1) / 2 - row) * PITCH + 0.4 : -1.4, row ? 0.9 : 1.5, row ? 0.2 : -0.6); mid.x += Math.cos(a) * side; mid.z -= Math.sin(a) * side;
    cam.aspect = w / h; cam.position.set(Math.sin(a) * Math.cos(t), Math.sin(t), Math.cos(a) * Math.cos(t)).multiplyScalar(away).add(mid); cam.lookAt(mid); cam.near = Math.max(1, away * 0.4); cam.far = away * 2 + 50; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const key = [w, h, yaw, tilt, zoom, side, row].join(); if (key !== view) { view = key; onView?.(BAYS.map(([x, z]) => { const v = new THREE.Vector3(x - 0.3, 2.9, z).project(cam); return { x: (v.x + 1) / 2, y: (1 - v.y) / 2 }; })); }
  };
  /** The colors of the vehicle shader are shared by all, so each is dressed right before it is drawn. */
  function dress(b) {
    if (b.s) { live.skinned.value = 0; renderer.outputColorSpace = THREE.LinearSRGBColorSpace; return wearLook(b.s, { model: b.c.v, paint: b.c.paint, lift: 0 }); }
    const m = b.made; live.rimKit.value = live.tireKit.value = live.lampOn.value = 0; live.film.value.set(0, 0, 0, 0); live.skin.value = m.skin; live.skinned.value = m.skin ? 1 : 0; if (typeof m.paint === "function") m.paint(); else live.paint.value.set(...m.paint); renderer.outputColorSpace = m.lit ? THREE.SRGBColorSpace : THREE.LinearSRGBColorSpace;
  }
  return {
    /** The name on the sign, or nothing for the first one. */
    name(text) { rename(ground, text); },
    /** The vehicles in the bays. Each keeps its place until it is not in the list anymore. `look` is there for a vehicle of a business, see makeWork.
     * @param {{ bay: number; id: number; v: string; look: { type: string; kind: string; skin?: string; body?: string; no?: string } | null; paint: string; tool: string; gas: string; crew: number; start: number; end: number }[]} cars */
    show(cars) { list = cars; bays.forEach((b, i) => { const c = cars.find((q) => q.bay === i + 1); if (b && (!c || c.id !== b.id)) leave(i); else if (b && c) b.c = c; }); dirty = true; },
    /** Draws one moment. `now` is the clock of the game. On a slow machine it draws less sharp, and in the end only now and then. @param {number} now @param {number} frame */
    draw(now, frame) {
      if (gone || !resize()) return; const gap = frame - last; last = frame; if (gap > 0 && gap < 4000 && drawn > 6 && !built) { slow = slow * 0.9 + gap * 0.1; if (slow > 40 && ratio > 1) { ratio = Math.max(1, ratio * 0.85); slow = 24; } }
      if (!dirty && (calm || slow > 130) && frame - drawnAt < 1500) return; drawnAt = frame; drawn++; dirty = false;
      // One new vehicle a frame, so that twenty at once do not stop the game.
      const next = list.find((c) => !bays[c.bay - 1]); built = !!next; if (next) { bays[next.bay - 1] = bring(next); dirty = true; }
      look(); renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.clear(); renderer.render(scene, cam);
      // Only what the camera can see: with one row in view the others cost nothing.
      eye.copy(cam.position).normalize(); const sees = (b) => { const v = new THREE.Vector3(b.x, 1, b.z).project(cam); return Math.abs(v.x) < 1.35 && Math.abs(v.y) < 1.45; };
      for (const b of bays) if (b) { const on = sees(b); b.group.visible = on; if (on) { dress(b); renderer.render(b.own, cam); play(b, now); } } renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.render(front, cam);
      canvas.dataset.cars = String(bays.filter(Boolean).length); canvas.dataset.frames = String(drawn);
    },
    /** Follows a finger: degrees to the side and up. */
    drag(x, y) { yaw = clamp(yaw - x, -52, 52); tilt = clamp(tilt + y, 14, 62); dirty = true; },
    /** Goes to one row, 1 to 4 from the street, or shows the whole shop with 0. */
    row(n) { row = n; zoom = 1; side = 0; yaw = n ? -8 : 0; tilt = n ? 24 : 32; dirty = true; },
    zoom(k) { zoom = clamp(zoom * k, 1, 3.4); dirty = true; return zoom; },
    home() { this.row(row); },
    dispose() { gone = true; canvas.removeEventListener("webglcontextlost", lost); canvas.removeEventListener("webglcontextrestored", back); bays.forEach((_, i) => leave(i)); ground.traverse((m) => m.geometry?.dispose()); for (const x of trash) x.dispose(); renderer.dispose(); },
  };
}
