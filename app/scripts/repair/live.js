// The car workshop while it works: the bays of parts.js, the real vehicles of the customers in them - cars, trucks, angkots and coaches - up on the lift when the work is under them, with tools, sparks, oil, smoke, paint and workers around them.
// Drawn by the graphics card of the player and loaded only when the shop is opened.
import * as THREE from "three";
import { drop, makeStand, wearLook } from "../cars/live.js";
import { detail, eye, ghost, layer, live } from "../cars/build.js";
import { mirror } from "../audio/gear.js";
import { melt, rename, worker } from "../carwash/parts.js";
import { group, place, simply } from "../towns/toys.js";
import { lights } from "../ac/parts.js";
import { makeWork } from "../works/models.js";
import { BAYS, PITCH, rails, ROWS, scissors, SHIRTS, station } from "./parts.js";
import { effectOf, tool } from "./tools.js";

const BITS = 24, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), dice = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
/** What happens at a part of the work from 0 to 1: everything is checked, then the work itself, then it is tried. */
export const stageOf = (p) => (p >= 1 ? "done" : p < 0.14 ? "check" : p < 0.86 ? "work" : "test");
/** How high the lift stands at that moment, from 0 to 1. */
export const liftAt = (p) => { const k = clamp(Math.min((p - 0.08) / 0.1, (0.94 - p) / 0.08), 0, 1); return k * k * (3 - 2 * k); };
const COLORS = { spark: "#ffe86b", drip: "#c9821a", mist: "#ffffff", cold: "#c9f3ff", smoke: "#9aa7b3", paint: "#ff8a7a" };

/** Throws when the browser has no WebGL.
 * @param {HTMLCanvasElement} canvas
 * @param {{ calm?: boolean; onView?: (spots: { x: number; y: number }[]) => void }} [o] `onView` gets the place over every bay, as parts of the picture, whenever the camera moved. */
export function createRepairShop(canvas, { calm = false, onView } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true }); renderer.autoClear = false; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true; detail.value = 520; layer.value = 9; ghost.value = 0; live.whirl.value = 0;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(20, 1, 1, 240), trash = [], keep = (x) => (trash.push(x), x); scene.background = new THREE.Color("#8ed65f"); const room = keep(mirror(renderer));
  const raw = simply(station), ground = melt(raw); raw.traverse((m) => m.geometry?.dispose()); scene.add(ground); lights(scene, 4096);
  // What moves is lit by the same sun, and is drawn after the vehicles.
  const front = new THREE.Scene(); lights(front).castShadow = false; front.environment = room; front.environmentIntensity = 0.35;
  const skins = Object.fromEntries(Object.entries(COLORS).map(([k, c]) => [k, keep(new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: k === "spark" || k === "drip" ? 1 : 0.62, depthWrite: k === "spark" || k === "drip" }))])), puff = keep(new THREE.IcosahedronGeometry(1, 1)), ray = keep(new THREE.MeshBasicMaterial({ color: "#54e0ff", transparent: true, opacity: 0.5, depthWrite: false })), star = keep(new THREE.OctahedronGeometry(1, 0)), bar = keep(new THREE.BoxGeometry(1, 1, 1)), at = new THREE.Object3D();
  const bays = BAYS.map(() => null); let now0 = 0, list = [], ratio = Math.min(2, window.devicePixelRatio || 1), slow = 0, last = 0, w = 0, h = 0, yaw = 0, tilt = 32, zoom = 1, side = 0, row = 0, view = "", drawn = 0, drawnAt = -9999, dirty = true, gone = false, built = false;

  /** A vehicle with everything that belongs to its work. */
  const bring = (c) => simply(() => build(c));
  function build(c) {
    const [x, z] = BAYS[c.bay - 1], own = new THREE.Scene(), r = dice(c.bay * 7919 + c.v.length * 31 + (c.id % 977) + 1); let s = null, made = null;
    if (c.look) { made = makeWork(c.look); made.all.position.set(x - 0.3, 0.07, z); own.add(made.all); if (made.lit) { lights(own).castShadow = false; own.environment = room; own.environmentIntensity = 0.5; } } else { s = makeStand(c.v); s.all.position.set(x - 0.3 - (s.ends[0] + s.ends[1]) / 2, 0.07, z); own.add(s.all); }
    own.updateMatrixWorld(true); const box = new THREE.Box3(); (s ? s.up : made.all).traverse((m) => { if (m.isMesh && m.visible && !m.material.transparent) { m.geometry.computeBoundingBox(); box.union(m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld)); } });
    const nose = Math.min(box.max.x, x + 2.7), tail = Math.max(box.min.x, x - 3.1), top = Math.min(box.max.y, 2.9), half = Math.min(1.15, (box.max.z - box.min.z) / 2), e = z + half, kind = effectOf(c.tool), thin = kind === "spark" || kind === "drip";
    // What this work needs stands on a red trolley next to the nose, and a tool box on the floor.
    const wood = new THREE.MeshStandardMaterial({ color: "#c92f22", roughness: 0.5 }), rim = new THREE.MeshStandardMaterial({ color: "#39434d", roughness: 0.6 }), slab = (w, h, d, y, m) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); q.position.y = y; return q; };
    const kit = group(place(tool(c.tool), nose + 0.1, 0.44, e + 0.46, { s: c.tool === "hoist" ? 0.62 : 0.76, ry: 0.75 }), place(group(slab(0.84, 0.26, 0.6, 0.25, wood), slab(0.9, 0.05, 0.66, 0.41, rim), slab(0.78, 0.1, 0.5, 0.06, rim)), nose + 0.1, 0, e + 0.46, { ry: 0.3 }), c.tool !== "toolbox" && place(tool("toolbox"), nose - 1.15, 0, e + 0.42, { s: 0.42, ry: 0.4 }));
    const still = melt(kit), men = Array.from({ length: c.crew }, (_, i) => melt(worker(SHIRTS[(c.bay + i * 2) % SHIRTS.length]))), bits = new THREE.InstancedMesh(thin ? star : puff, skins[kind], BITS), scan = new THREE.Mesh(bar, ray), glints = new THREE.InstancedMesh(star, skins.spark, 7), legs = c.up ? melt(scissors()) : null, deck = c.up ? melt(rails()) : null, all = new THREE.Group().add(still, ...men, bits, scan, glints); if (legs) { all.add(legs, deck); for (const m of [legs, deck]) m.position.set(x - 0.3, 0, z); } kit.traverse((m) => m.geometry?.dispose());
    for (const m of [bits, glints]) m.frustumCulled = false; for (const m of [still, legs, deck, ...men]) m?.traverse((q) => { q.castShadow = false; q.receiveShadow = false; }); front.add(all);
    return { id: c.id, key: c.key, c, s, made, own, kind, still, men, bits, scan, glints, legs, deck, rise: c.look ? 0.95 : 1.2, high: 0, group: all, nose, tail, top, half, x, z, falls: Array.from({ length: BITS }, () => [r(), r() * 2 - 1, r()]) };
  }
  function leave(i) { const b = bays[i]; if (!b) return; front.remove(b.group); for (const m of [b.still, b.legs, b.deck, ...b.men]) m?.traverse((q) => q.geometry?.dispose()); for (const m of [b.bits, b.glints]) m.dispose(); if (b.made?.skin && live.skin.value === b.made.skin) live.skin.value = null; b.made?.skin?.dispose?.(); b.own.environment = null; drop(b.own); bays[i] = null; dirty = true; }
  const set = (m, i, x, y, z, a, b = a, c = a) => { at.position.set(x, y, z); at.scale.set(a, b, c); at.rotation.set(0, 0, 0); at.updateMatrix(); m.setMatrixAt(i, at.matrix); };

  const partOf = (b) => clamp((now0 - b.c.start) / (b.c.end - b.c.start), 0, 1);
  function play(b, now) {
    const c = b.c, t = calm ? 0.2 : now / 1000, p = partOf(b), stage = stageOf(p), long = b.nose - b.tail, e = b.z + b.half, up = b.high;
    // The lift: the blue scissors open, the yellow rails go up with the wheels.
    if (b.legs) { const k = Math.max(0.035, up); b.legs.scale.set(1 - up * 0.1, k, 1); b.deck.position.y = Math.max(0.02, up - 0.02); }
    // A ring of light reads the vehicle from nose to tail.
    b.scan.visible = stage === "check"; if (b.scan.visible) { const f = calm ? 0.5 : 0.5 + 0.5 * Math.sin(t * 1.3 + c.bay); b.scan.position.set(b.tail + long * f, b.top * 0.5 + 0.05 + up, b.z); b.scan.scale.set(0.05, b.top + 0.1, b.half * 2 + 0.24); }
    // Sparks, oil that runs into a pan, paint, foam, smoke or cold air, whatever this work gives.
    b.bits.visible = stage === "work" && (calm || b.kind !== "spark" || (t * 0.7 + c.bay * 0.37) % 1 < 0.62);
    if (b.bits.visible) { b.falls.forEach(([u, v, q], i) => {
      const f = (q + t * (b.kind === "spark" ? 1.7 : b.kind === "drip" ? 1.1 : 0.45)) % 1, side = i % 2, mid = b.nose - 1;
      if (b.kind === "spark") set(b.bits, i, (side ? b.nose + 0.02 : mid - 0.5) + (side ? f * 0.5 * u : v * f * 0.35), up + b.top * 0.4 + f * (0.55 * u) - f * f * 0.95, side ? b.z + v * f * 0.45 : e + 0.04 + f * 0.4 * u, 0.034 * (1 - f) + 0.006);
      else if (b.kind === "drip") { const from = up + 0.22; set(b.bits, i, mid + v * 0.06, Math.max(0.08, from - f * f * from), (up > 0.3 ? b.z + 0.1 : e + 0.1) + (u - 0.5) * 0.06, 0.035, 0.07, 0.035); }
      else if (b.kind === "smoke") set(b.bits, i, b.tail - 0.1 - f * 0.9, up + 0.35 + f * 0.9 * u, b.z + v * (0.2 + f * 0.4), 0.05 + 0.15 * Math.sin(f * Math.PI));
      else if (b.kind === "cold") { const k = v > -0.2 ? 1 : -1; set(b.bits, i, b.tail + long * (0.2 + u * 0.55), up + b.top * 0.62 - f * b.top * 0.5 + 0.06, b.z + k * (b.half * 0.92 + f * 0.55), 0.04 + 0.11 * Math.sin(f * Math.PI)); }
      else set(b.bits, i, b.nose - 1.5 + Math.sin(t * 0.8) * 0.5 + v * f * 0.45, up + b.top * 0.45 + v * f * 0.3, e + 0.45 - f * 0.42, 0.03 + 0.09 * Math.sin(f * Math.PI));
    }); b.bits.instanceMatrix.needsUpdate = true; }
    // One works at the nose, or under the vehicle when it is up, one at the trolley, one at the other side. When it is done they wave.
    b.men.forEach((m, i) => { const bob = calm ? 0 : Math.sin(t * 5 + i + c.bay), off = stage === "done", under = up > 0.6, [x, z, ry] = i === 0 ? [b.nose + 0.5, b.z - 0.45, -Math.PI / 2] : i === 1 ? [b.nose - 1.7, e + 0.55, Math.PI] : i === 2 ? [b.nose - 1.3, b.z - b.half - 0.42, 0] : [b.tail + 0.5, e + 0.5, Math.PI]; m.position.set(x + (off ? 0 : Math.sin(t * 0.7 + i * 2 + c.bay) * 0.1), Math.abs(bob) * (off ? 0.09 : 0.035) + 0.02, z - (under && i === 1 ? 0.12 : 0)); m.rotation.y = off ? 0.8 : ry + bob * 0.2; });
    b.glints.visible = stage === "done"; if (b.glints.visible) { for (let i = 0; i < 7; i++) { const [u, v] = b.falls[i], k = calm ? 0.09 : Math.max(0, Math.sin(t * 2 + i * 1.7)) * 0.14; set(b.glints, i, b.tail + long * u, b.top + 0.15 + (i % 3) * 0.12, b.z + v * b.half, k * 0.4, k, k * 0.4); } b.glints.instanceMatrix.needsUpdate = true; }
  }
  const lost = (e) => e.preventDefault(), back = () => { renderer.shadowMap.needsUpdate = true; dirty = true; }; canvas.addEventListener("webglcontextlost", lost); canvas.addEventListener("webglcontextrestored", back);
  const resize = () => { const a = canvas.clientWidth, b = canvas.clientHeight; if (!a || !b) return false; if (a !== w || b !== h || renderer.getPixelRatio() !== ratio) { w = a; h = b; renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); dirty = true; } return true; };
  const look = () => {
    const a = THREE.MathUtils.degToRad(45 + yaw), t = THREE.MathUtils.degToRad(tilt), high = (row ? Math.max(8.4, (18.5 * h) / w) : Math.max(19.5, (28.5 * h) / w)) / zoom, away = high / 2 / Math.tan(THREE.MathUtils.degToRad(10)), mid = new THREE.Vector3(row ? ((ROWS + 1) / 2 - row) * PITCH + 0.5 : -1.3, row ? 0.9 : 1.9, row ? 0.2 : -0.5); mid.x += Math.cos(a) * side; mid.z -= Math.sin(a) * side;
    cam.aspect = w / h; cam.position.set(Math.sin(a) * Math.cos(t), Math.sin(t), Math.cos(a) * Math.cos(t)).multiplyScalar(away).add(mid); cam.lookAt(mid); cam.near = Math.max(1, away * 0.4); cam.far = away * 2 + 50; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const key = [w, h, yaw, tilt, zoom, side, row].join(); if (key !== view) { view = key; onView?.(BAYS.map(([x, z]) => { const v = new THREE.Vector3(x - 0.3, 2.9, z).project(cam); return { x: (v.x + 1) / 2, y: (1 - v.y) / 2 }; })); }
  };
  /** The colors of the vehicle shader are shared by all, so each is dressed right before it is drawn. */
  function dress(b) {
    b.high = b.c.up ? liftAt(partOf(b)) * b.rise : 0;
    if (b.s) { live.skinned.value = 0; renderer.outputColorSpace = THREE.LinearSRGBColorSpace; return wearLook(b.s, { model: b.c.v, paint: b.c.paint, lift: b.high }); }
    const m = b.made; m.all.position.y = 0.07 + b.high; live.rimKit.value = live.tireKit.value = live.lampOn.value = 0; live.film.value.set(0, 0, 0, 0); live.skin.value = m.skin; live.skinned.value = m.skin ? 1 : 0; if (typeof m.paint === "function") m.paint(); else live.paint.value.set(...m.paint); renderer.outputColorSpace = m.lit ? THREE.SRGBColorSpace : THREE.LinearSRGBColorSpace;
  }
  return {
    /** The name on the sign, or nothing for the first one. */
    name(text) { rename(ground, text); },
    /** The vehicles in the bays. Each keeps its place until it is not in the list anymore. `look` is there for a vehicle of a business, see makeWork. `up`: on the lift.
     * @param {{ key: string; bay: number; id: number; v: string; look: { type: string; kind: string; skin?: string; body?: string; no?: string } | null; paint: string; tool: string; up: boolean; crew: number; start: number; end: number }[]} cars */
    show(cars) { list = cars; bays.forEach((b, i) => { const c = cars.find((q) => q.bay === i + 1); if (b && (!c || c.key !== b.key)) leave(i); else if (b && c) b.c = c; }); dirty = true; },
    /** Draws one moment. `now` is the clock of the game. On a slow machine it draws less sharp, and in the end only now and then. @param {number} now @param {number} frame */
    draw(now, frame) {
      if (gone || !resize()) return; const gap = frame - last; last = frame; if (gap > 0 && gap < 4000 && drawn > 6 && !built) { slow = slow * 0.9 + gap * 0.1; if (slow > 40 && ratio > 1) { ratio = Math.max(1, ratio * 0.85); slow = 24; } }
      if (!dirty && (calm || slow > 130) && frame - drawnAt < 1500) return; drawnAt = frame; now0 = now; drawn++; dirty = false;
      // One new vehicle a frame, so that ten at once do not stop the game.
      const next = list.find((c) => !bays[c.bay - 1]); built = !!next; if (next) { bays[next.bay - 1] = bring(next); dirty = true; }
      look(); renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.clear(); renderer.render(scene, cam);
      // Only what the camera can see: with one row in view the others cost nothing.
      eye.copy(cam.position).normalize(); const sees = (b) => { const v = new THREE.Vector3(b.x, 1, b.z).project(cam); return Math.abs(v.x) < 1.35 && Math.abs(v.y) < 1.45; };
      for (const b of bays) if (b) { const on = sees(b); b.group.visible = on; if (on) { dress(b); renderer.render(b.own, cam); play(b, now); } } renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.render(front, cam);
      canvas.dataset.cars = String(bays.filter(Boolean).length); canvas.dataset.frames = String(drawn);
    },
    /** Follows a finger: degrees to the side and up. */
    drag(x, y) { yaw = clamp(yaw - x, -52, 52); tilt = clamp(tilt + y, 14, 62); dirty = true; },
    /** Goes to one row, 1 or 2 from the street, or shows the whole shop with 0. */
    row(n) { row = n; zoom = 1; side = 0; yaw = n ? -8 : 0; tilt = n ? 24 : 32; dirty = true; },
    zoom(k) { zoom = clamp(zoom * k, 1, 3.4); dirty = true; return zoom; },
    home() { this.row(row); },
    dispose() { gone = true; canvas.removeEventListener("webglcontextlost", lost); canvas.removeEventListener("webglcontextrestored", back); bays.forEach((_, i) => leave(i)); ground.traverse((m) => m.geometry?.dispose()); for (const x of trash) x.dispose(); renderer.dispose(); },
  };
}
