// The car electrics shop while it works: the bays of parts.js, the real cars of the customers in them, and the tools, cables, sparks, light and workers around them. And a stage at night that shows the lamps of a car of your own.
// Drawn by the graphics card of the player and loaded only when the shop is opened.
import * as THREE from "three";
import { drop, makeStand, skinOf, stockSkin, wearLook } from "../cars/live.js";
import { detail, eye, ghost, layer, live } from "../cars/build.js";
import { mirror } from "../audio/gear.js";
import { melt, rename, worker } from "../carwash/parts.js";
import { group, place, simply } from "../towns/toys.js";
import { lights } from "../ac/parts.js";
import { hose } from "../ac/tools.js";
import { lightUp } from "./glow.js";
import { BAYS, PITCH, ROWS, SHIRTS, station } from "./parts.js";
import { lampModel, tool } from "./tools.js";

const SPARKS = 26, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), dice = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
/** What happens at a part of the work from 0 to 1: everything is measured, then the work itself with sparks, then the lamps are tried. */
export const stageOf = (p) => (p >= 1 ? "done" : p < 0.25 ? "check" : p < 0.78 ? "work" : "test");
/** The light of a test: what this customer came for, or simply all the lamps. */
const lightsOf = (c) => { const k = [0.55, 0.75, 1, 1.2][c.tier] ?? 0.6, w = { c: c.tier === 3 ? c.glow : ["#fff0b0", "#ffffff", "#d9ecff"][c.tier] ?? "#fff3c4", k }, base = { c: "#fff0b0", k: 0.45 }; switch (c.lamp) { case "head": case "proj": return { front: w }; case "fog": return { front: base, fog: { c: c.tier === 3 ? c.glow : "#ffd23f", k: k + 0.2 } }; case "drl": return { drl: w }; case "sign": return { sign: { c: "#ff9a1f", k } }; case "stop": return { stop: { c: "#ff2a2a", k } }; case "cabin": return { cabin: { ...w, k: k + 0.4 } }; case "under": return { under: { c: c.glow, k } }; case "bar": return { bar: w, front: base }; default: return { front: base, stop: { c: "#ff2a2a", k: 0.4 } }; } };

/** Throws when the browser has no WebGL.
 * @param {HTMLCanvasElement} canvas
 * @param {{ calm?: boolean; onView?: (spots: { x: number; y: number }[]) => void }} [o] `onView` gets the place over every bay, as parts of the picture, whenever the camera moved. */
export function createVoltShop(canvas, { calm = false, onView } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true }); renderer.autoClear = false; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true; detail.value = 520; layer.value = 9; ghost.value = 0; live.whirl.value = 0;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(20, 1, 1, 240), trash = [], keep = (x) => (trash.push(x), x); scene.background = new THREE.Color("#8ed65f"); const room = keep(mirror(renderer));
  const raw = simply(station), ground = melt(raw); raw.traverse((m) => m.geometry?.dispose()); scene.add(ground); lights(scene, 4096);
  // What moves is lit by the same sun, and is drawn after the vehicles.
  const front = new THREE.Scene(); lights(front).castShadow = false; front.environment = room; front.environmentIntensity = 0.35;
  const spark = keep(new THREE.MeshBasicMaterial({ color: "#ffe86b" })), ray = keep(new THREE.MeshBasicMaterial({ color: "#54e0ff", transparent: true, opacity: 0.5, depthWrite: false })), star = keep(new THREE.OctahedronGeometry(1, 0)), bar = keep(new THREE.BoxGeometry(1, 1, 1)), at = new THREE.Object3D();
  const bays = BAYS.map(() => null); let now0 = 0, list = [], ratio = Math.min(2, window.devicePixelRatio || 1), slow = 0, last = 0, w = 0, h = 0, yaw = 0, tilt = 32, zoom = 1, side = 0, row = 0, view = "", drawn = 0, drawnAt = -9999, dirty = true, gone = false, built = false;

  /** A car with everything that belongs to its work. */
  const bring = (c) => simply(() => build(c));
  function build(c) {
    const [x, z] = BAYS[c.bay - 1], own = new THREE.Scene(), r = dice(c.bay * 7919 + c.v.length * 31 + (c.id % 977) + 1), s = makeStand(c.v); s.all.position.set(x - 0.3 - (s.ends[0] + s.ends[1]) / 2, 0.03, z); own.add(s.all);
    own.updateMatrixWorld(true); const box = new THREE.Box3(); s.up.traverse((m) => { if (m.isMesh && m.visible && !m.material.transparent) { m.geometry.computeBoundingBox(); box.union(m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld)); } });
    const nose = Math.min(box.max.x, x + 2.5), tail = Math.max(box.min.x, x - 2.9), top = Math.min(box.max.y, 2.8), half = Math.min(1.05, (box.max.z - box.min.z) / 2), e = z + half;
    // What this work needs stands next to the nose, with its cable to the car. A new lamp waits on a box.
    const kit = group(place(c.lamp ? lampModel(c.lamp, c.tier) : tool(c.tool), nose + 0.15, c.lamp ? 0.42 : 0.3, e + 0.5, { s: 0.72, ry: 0.75 }), place(tool(c.lamp ? "meter" : c.tool === "battery" ? "meter" : "battery"), nose - 1.05, 0, e + 0.42, { s: 0.52, ry: 0.4 }),
      place(group(new THREE.Mesh(new THREE.BoxGeometry(0.8, c.lamp ? 0.42 : 0.3, 0.6), new THREE.MeshStandardMaterial({ color: c.lamp ? "#1d2b4f" : "#e0a25e", roughness: 0.6 }))), nose + 0.15, c.lamp ? 0.21 : 0.15, e + 0.5, { ry: 0.3 }), ["#e8402c", "#252b34"].map((k, i) => hose([[nose - 1.05 + i * 0.16, 0.34, e + 0.42], [nose - 0.8 + i * 0.1, 0.1, e + 0.2], [nose - 0.45, 0.3, e + 0.02], [nose - 0.3, top * 0.42, e - 0.12 - i * 0.16]], k, 0.022)));
    const still = melt(kit), men = Array.from({ length: c.crew }, (_, i) => melt(worker(SHIRTS[(c.bay + i * 2) % SHIRTS.length]))), sparks = new THREE.InstancedMesh(star, spark, SPARKS), scan = new THREE.Mesh(bar, ray), glints = new THREE.InstancedMesh(star, spark, 7), light = lightUp({ nose, tail, top, half, z }, lightsOf(c), 2.6), all = new THREE.Group().add(still, ...men, sparks, scan, glints, light.group); kit.traverse((m) => m.geometry?.dispose());
    for (const m of [sparks, glints]) m.frustumCulled = false; for (const m of [still, ...men]) m.traverse((q) => { q.castShadow = false; q.receiveShadow = false; }); front.add(all); const skin = c.skin ? skinOf(c.skin) : /^(nc-|f1-)/.test(c.v) ? stockSkin(c.v) : null;
    return { id: c.id, key: c.key, c, s, own, skin, still, men, sparks, scan, glints, light, group: all, nose, tail, top, half, x, z, falls: Array.from({ length: SPARKS }, () => [r(), r() * 2 - 1, r()]) };
  }
  function leave(i) { const b = bays[i]; if (!b) return; front.remove(b.group); for (const m of [b.still, ...b.men]) m.traverse((q) => q.geometry?.dispose()); for (const m of [b.sparks, b.glints]) m.dispose(); b.light.drop(); b.skin?.dispose(); drop(b.own); bays[i] = null; dirty = true; }
  const set = (m, i, x, y, z, a, b = a, c = a) => { at.position.set(x, y, z); at.scale.set(a, b, c); at.rotation.set(0, 0, 0); at.updateMatrix(); m.setMatrixAt(i, at.matrix); };

  function play(b, now) {
    const c = b.c, t = calm ? 0.2 : now / 1000, p = clamp((now - c.start) / (c.end - c.start), 0, 1), stage = stageOf(p), long = b.nose - b.tail, e = b.z + b.half;
    // A ring of light reads the car from nose to tail.
    b.scan.visible = stage === "check"; if (b.scan.visible) { const f = calm ? 0.5 : 0.5 + 0.5 * Math.sin(t * 1.3 + c.bay); b.scan.position.set(b.tail + long * f, b.top * 0.5 + 0.05, b.z); b.scan.scale.set(0.05, b.top + 0.1, b.half * 2 + 0.24); }
    // Sparks where somebody solders: at the nose, and now and then at the door.
    b.sparks.visible = stage === "work" && (calm || (t * 0.7 + c.bay * 0.37) % 1 < 0.62); if (b.sparks.visible) { b.falls.forEach(([u, v, q], i) => { const f = (q + t * 1.7) % 1, side = i % 2; set(b.sparks, i, (side ? b.nose + 0.02 : b.nose - 1.5) + (side ? f * 0.5 * u : v * f * 0.35), b.top * 0.45 + f * (0.55 * u) - f * f * 0.95, side ? b.z + v * f * 0.45 : e + 0.04 + f * 0.4 * u, 0.034 * (1 - f) + 0.006); }); b.sparks.instanceMatrix.needsUpdate = true; }
    b.light.group.visible = stage === "test" || stage === "done"; if (b.light.group.visible) { b.light.tick(calm ? 0.35 : t); if (stage === "test" && !calm) b.light.group.visible = (t * 1.1) % 1 > 0.18; }
    // One works at the nose, one at the tool, one at the other side. When it is done they wave.
    b.men.forEach((m, i) => { const bob = calm ? 0 : Math.sin(t * 5 + i + c.bay), off = stage === "done", [x, z, ry] = i === 0 ? [b.nose + 0.5, b.z - 0.45, -Math.PI / 2] : i === 1 ? [b.nose - 1.55, e + 0.52, Math.PI] : [b.nose - 1.3, b.z - b.half - 0.42, 0]; m.position.set(x + (off ? 0 : Math.sin(t * 0.7 + i * 2 + c.bay) * 0.1), Math.abs(bob) * (off ? 0.09 : 0.035) + 0.02, z); m.rotation.y = off ? 0.8 : ry + bob * 0.2; });
    b.glints.visible = stage === "done"; if (b.glints.visible) { for (let i = 0; i < 7; i++) { const [u, v] = b.falls[i], k = calm ? 0.09 : Math.max(0, Math.sin(t * 2 + i * 1.7)) * 0.14; set(b.glints, i, b.tail + long * u, b.top + 0.15 + (i % 3) * 0.12, b.z + v * b.half, k * 0.4, k, k * 0.4); } b.glints.instanceMatrix.needsUpdate = true; }
  }
  const lost = (e) => e.preventDefault(), back = () => { renderer.shadowMap.needsUpdate = true; dirty = true; }; canvas.addEventListener("webglcontextlost", lost); canvas.addEventListener("webglcontextrestored", back);
  const resize = () => { const a = canvas.clientWidth, b = canvas.clientHeight; if (!a || !b) return false; if (a !== w || b !== h || renderer.getPixelRatio() !== ratio) { w = a; h = b; renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); dirty = true; } return true; };
  const look = () => {
    const a = THREE.MathUtils.degToRad(45 + yaw), t = THREE.MathUtils.degToRad(tilt), high = (row ? Math.max(8.4, (18.5 * h) / w) : Math.max(18.5, (27 * h) / w)) / zoom, away = high / 2 / Math.tan(THREE.MathUtils.degToRad(10)), mid = new THREE.Vector3(row ? ((ROWS + 1) / 2 - row) * PITCH + 0.5 : -1.3, row ? 0.9 : 1.9, row ? 0.2 : -0.5); mid.x += Math.cos(a) * side; mid.z -= Math.sin(a) * side;
    cam.aspect = w / h; cam.position.set(Math.sin(a) * Math.cos(t), Math.sin(t), Math.cos(a) * Math.cos(t)).multiplyScalar(away).add(mid); cam.lookAt(mid); cam.near = Math.max(1, away * 0.4); cam.far = away * 2 + 50; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const key = [w, h, yaw, tilt, zoom, side, row].join(); if (key !== view) { view = key; onView?.(BAYS.map(([x, z]) => { const v = new THREE.Vector3(x - 0.3, 2.9, z).project(cam); return { x: (v.x + 1) / 2, y: (1 - v.y) / 2 }; })); }
  };
  /** The colors of the vehicle shader are shared by all, so each is dressed right before it is drawn. */
  function dress(b) { live.skin.value = b.skin; live.skinned.value = b.skin ? 1 : 0; renderer.outputColorSpace = THREE.LinearSRGBColorSpace; const p = (drawnAt && (now0 - b.c.start) / (b.c.end - b.c.start)) || 0; wearLook(b.s, { lift: 0, ...b.c.look, ...(p < 0.78 && b.c.lamp && { neon: undefined, lights: undefined }) }); }
  return {
    /** The name on the sign, or nothing for the first one. */
    name(text) { rename(ground, text); },
    /** The cars in the bays. Each keeps its place until it is not in the list anymore. `look` is what it wears, `lamp` and `tier` what is fitted.
     * @param {{ key: string; bay: number; id: number; v: string; look: { model: string; paint: string; rim?: string; body?: string; lights?: string; tires?: string; film?: string; neon?: string }; skin?: HTMLCanvasElement | null; tool: string; lamp?: string; tier: number; glow: string; crew: number; start: number; end: number }[]} cars */
    show(cars) { list = cars; bays.forEach((b, i) => { const c = cars.find((q) => q.bay === i + 1); if (b && (!c || c.key !== b.key)) leave(i); else if (b && c) b.c = c; }); dirty = true; },
    /** Draws one moment. `now` is the clock of the game. On a slow machine it draws less sharp, and in the end only now and then. @param {number} now @param {number} frame */
    draw(now, frame) {
      if (gone || !resize()) return; const gap = frame - last; last = frame; if (gap > 0 && gap < 4000 && drawn > 6 && !built) { slow = slow * 0.9 + gap * 0.1; if (slow > 40 && ratio > 1) { ratio = Math.max(1, ratio * 0.85); slow = 24; } }
      if (!dirty && (calm || slow > 130) && frame - drawnAt < 1500) return; drawnAt = frame; now0 = now; drawn++; dirty = false;
      // One new car a frame, so that ten at once do not stop the game.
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

/** A car of your own in a dark garage, with every lamp it has switched on. Drag to walk around it.
 * @param {HTMLCanvasElement} canvas @param {{ calm?: boolean }} [o] */
export function createLampStage(canvas, { calm = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true }); renderer.autoClear = false; detail.value = 800; layer.value = 9; ghost.value = 0; live.whirl.value = 0;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, 1, 90), trash = [], keep = (x) => (trash.push(x), x), air = new THREE.Scene(); scene.background = new THREE.Color("#0e1430"); scene.fog = new THREE.Fog("#0e1430", 16, 36);
  scene.add(new THREE.HemisphereLight("#8ea2ff", "#1a1f3a", 1.1)); const key = new THREE.DirectionalLight("#9fb4ff", 1.1); key.position.set(4, 9, 6); scene.add(key); const put = (g, c, x, y, z, more = {}) => { const m = new THREE.Mesh(keep(g), keep(new THREE.MeshStandardMaterial({ color: c, roughness: 0.55, ...more }))); m.position.set(x, y, z); scene.add(m); return m; };
  put(new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), "#343e63", 0, -0.01, 0); put(new THREE.CylinderGeometry(4.3, 4.3, 0.03, 72), "#4a5686", 0, 0, 0); put(new THREE.TorusGeometry(4.3, 0.045, 8, 96).rotateX(Math.PI / 2), "#ffd21f", 0, 0.03, 0, { emissive: "#ffb800", emissiveIntensity: 0.9 });
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, r = 13 + (i % 3) * 1.6, h = 2.5 + ((i * 7) % 5) * 1.2; put(new THREE.BoxGeometry(2.6, h, 2.6), "#1b2450", Math.cos(a) * r, h / 2, Math.sin(a) * r); for (let k = 0; k < 4; k++) put(new THREE.BoxGeometry(0.34, 0.42, 0.34), "#ffe9a0", Math.cos(a) * (r - 1.45) + Math.sin(a) * (k - 1.5) * 0.5, 1 + (k % 2) * 0.9, Math.sin(a) * (r - 1.45) - Math.cos(a) * (k - 1.5) * 0.5, { emissive: "#ffcf5a", emissiveIntensity: 0.9 }); }
  let c = null, s = null, own = null, skin = null, light = null, car = "", lamps = "", yaw = 38, tilt = 15, held = false, last = 0, at = -9999, slow = 0, drawn = 0, w = 0, h = 0, ratio = Math.min(2.5, window.devicePixelRatio || 1), dirty = true, gone = false, spot = null;
  return {
    /** @param {{ key: string; look: { model: string; paint: string; rim?: string; body?: string; lights?: string; tires?: string; film?: string; neon?: string }; skin?: HTMLCanvasElement | null; on: Parameters<typeof lightUp>[1] }} next */
    show(next) {
      if (next.key !== car) { car = next.key; if (own) drop(own); skin?.dispose(); skin = next.skin ? skinOf(next.skin) : /^(nc-|f1-)/.test(next.look.model) ? stockSkin(next.look.model) : null; s = makeStand(next.look.model); own = new THREE.Scene(); s.all.position.set(-(s.ends[0] + s.ends[1]) / 2, 0.03, 0); own.add(s.all); own.updateMatrixWorld(true); const b = new THREE.Box3(); s.up.traverse((m) => { if (m.isMesh && m.visible && !m.material.transparent) { m.geometry.computeBoundingBox(); b.union(m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld)); } }); spot = { nose: b.max.x, tail: b.min.x, top: b.max.y, half: Math.min(1.1, (b.max.z - b.min.z) / 2), z: 0 }; lamps = ""; }
      const k = JSON.stringify(next.on); if (k !== lamps) { lamps = k; if (light) { air.remove(light.group); light.drop(); } light = lightUp(spot, next.on, 7); air.add(light.group); } c = next; dirty = true;
    },
    /** @param {number} frame */
    draw(frame) {
      const a = canvas.clientWidth, b = canvas.clientHeight; if (gone || !a || !b || !c) return; const gap = frame - last; if (drawn > 4 && gap < 4000) { slow = slow * 0.9 + gap * 0.1; if (slow > 40 && ratio > 1) { ratio = Math.max(1, ratio * 0.85); slow = 24; w = 0; } } last = frame;
      if (!calm && !held && slow < 130) { yaw = 38 + Math.sin(frame / 4200) * 24; dirty = true; } if (!dirty && frame - at < 1500) return; at = frame; drawn++; dirty = false;
      if (a !== w || b !== h) { w = a; h = b; renderer.setPixelRatio(ratio); renderer.setSize(a, b, false); cam.aspect = a / b; }
      const u = THREE.MathUtils.degToRad(yaw), v = THREE.MathUtils.degToRad(tilt), d = Math.max(13, 15.5 / cam.aspect); cam.position.set(Math.cos(u) * Math.cos(v) * d + 0.7, 0.7 + Math.sin(v) * d, Math.sin(u) * Math.cos(v) * d); cam.lookAt(0.7, 0.7, 0); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
      renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.clear(); renderer.render(scene, cam); eye.copy(cam.position).normalize(); live.skin.value = skin; live.skinned.value = skin ? 1 : 0; renderer.outputColorSpace = THREE.LinearSRGBColorSpace; wearLook(s, { lift: 0, ...c.look }); renderer.render(own, cam); live.skinned.value = 0;
      renderer.outputColorSpace = THREE.SRGBColorSpace; light?.tick(calm ? 0.35 : frame / 1000); renderer.render(air, cam); canvas.dataset.frames = String(drawn);
    },
    hold(on) { held = on; }, drag(x, y) { held = true; yaw -= x * 0.4; tilt = clamp(tilt + y * 0.25, 4, 50); dirty = true; },
    dispose() { gone = true; if (own) drop(own); skin?.dispose(); light?.drop(); for (const x of trash) x.dispose(); renderer.dispose(); },
  };
}
