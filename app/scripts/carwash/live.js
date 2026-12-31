// The car wash while it works: the station of parts.js, the real cars of the customers in the bays, and water, foam, rollers and workers around them.
// Drawn by the graphics card of the player and loaded only when the car wash is opened.
import * as THREE from "three";
import { drop, makeStand, wearLook } from "../cars/live.js";
import { detail, eye, ghost, layer, live } from "../cars/build.js";
import { BAYS, lights, melt, roller, rename, SHIRTS, station, worker } from "./parts.js";

const FOAM = 95, DROPS = 46, COLORS = ["#ff5f8a", "#ffb31f", "#2fb8e8", "#58c04a", "#9a6be0"], UP = new THREE.Vector3(0, -1, 0);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = (p, a, b) => { const t = clamp((p - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const dice = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
/** What happens at a part of the wash from 0 to 1: water first, then foam and the roller, water again, and towels. */
export const stageOf = (p) => (p >= 1 ? "done" : p < 0.18 ? "rinse" : p < 0.62 ? "foam" : p < 0.78 ? "rinse" : "dry");

/** Throws when the browser has no WebGL.
 * @param {HTMLCanvasElement} canvas
 * @param {{ calm?: boolean; onView?: (spots: { x: number; y: number }[]) => void }} [o] `onView` gets the place over every bay, as parts of the picture, whenever the camera moved. */
export function createCarWash(canvas, { calm = false, onView } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true }); renderer.autoClear = false; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true; detail.value = 420; layer.value = 9; ghost.value = 0; live.whirl.value = 0;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(20, 1, 1, 140), trash = [], keep = (x) => (trash.push(x), x); scene.background = new THREE.Color("#86d45a");
  const raw = station(), ground = melt(raw); raw.traverse((m) => m.geometry?.dispose()); scene.add(ground); lights(scene);
  // What moves is lit by the same sun, and is drawn after the cars.
  const front = new THREE.Scene(); lights(front).castShadow = false;
  const white = keep(new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.55, emissive: "#dff1ff", emissiveIntensity: 0.28 })), wet = keep(new THREE.MeshBasicMaterial({ color: "#bfeaff", transparent: true, opacity: 0.75, depthWrite: false })), shiny = keep(new THREE.MeshBasicMaterial({ color: "#ffffff" }));
  const blob = keep(new THREE.IcosahedronGeometry(1, 2)), streak = keep(new THREE.CylinderGeometry(0.012, 0.02, 0.3, 5)), star = keep(new THREE.OctahedronGeometry(1, 0)), at = new THREE.Object3D();
  const bays = BAYS.map(() => null); let list = [], ratio = Math.min(2, window.devicePixelRatio || 1), slow = 0, last = 0, w = 0, h = 0, yaw = 0, tilt = 31, zoom = 1, side = 0, view = "", drawn = 0, drawnAt = -9999, dirty = true, gone = false, built = false;

  /** A car with everything that belongs to its wash. */
  function bring(c) {
    const s = makeStand(c.model), [x, z] = BAYS[c.bay - 1], own = new THREE.Scene(), mid = (s.ends[0] + s.ends[1]) / 2, r = dice(c.bay * 7919 + c.model.length * 31); s.all.position.set(x - mid, 0.03, z); own.add(s.all); own.updateMatrixWorld(true);
    const skin = s.up.children.filter((m) => m.isMesh && m.visible), ray = new THREE.Raycaster(), spots = [], half = 0.78;
    // Where foam lies: rays from above find the roof, the hood and the shoulders. The sides get theirs from the sides.
    for (let i = 0; i < FOAM; i++) { const u = x - mid + s.ends[0] + 0.12 + r() * (s.ends[1] - s.ends[0] - 0.24), flank = i % 4 === 0, e = r() < 0.7 ? 1 : -1; if (flank) ray.set(new THREE.Vector3(u, 0.4 + r() * 0.45, z + e * 4), new THREE.Vector3(0, 0, -e)); else ray.set(new THREE.Vector3(u, 6, z + (r() * 2 - 1) * half), UP); const hit = ray.intersectObjects(skin, false)[0]; if (hit) spots.push([hit.point.x, hit.point.y, hit.point.z, 0.09 + r() * 0.12, r()]); }
    const foam = new THREE.InstancedMesh(blob, white, Math.max(1, spots.length)), rain = new THREE.InstancedMesh(streak, wet, DROPS), glints = new THREE.InstancedMesh(star, shiny, 5), brush = melt(roller(COLORS[(c.bay - 1) % 5])), men = Array.from({ length: c.crew }, (_, i) => melt(worker(SHIRTS[(c.bay + i * 2) % SHIRTS.length]))), group = new THREE.Group().add(foam, rain, glints, brush, ...men);
    for (const m of [foam, rain, glints]) m.frustumCulled = false; front.add(group); const top = new THREE.Box3().setFromObject(s.up).max.y;
    return { id: c.id, c, s, own, spots, foam, rain, glints, brush, men, group, top, from: x + s.ends[0] - mid, to: x + s.ends[1] - mid, x, z, falls: Array.from({ length: DROPS }, () => [r(), r() * 2 - 1, r()]) };
  }
  function leave(i) { const b = bays[i]; if (!b) return; front.remove(b.group); for (const m of [b.brush, ...b.men]) m.traverse((q) => q.geometry?.dispose()); for (const m of [b.foam, b.rain, b.glints]) m.dispose(); drop(b.own); bays[i] = null; dirty = true; }
  const set = (m, i, x, y, z, a, b = a, c = a) => { at.position.set(x, y, z); at.scale.set(a, b, c); at.rotation.set(0, 0, 0); at.updateMatrix(); m.setMatrixAt(i, at.matrix); };

  function play(b, now) {
    const c = b.c, t = calm ? 0 : now / 1000, p = clamp((now - c.start) / (c.end - c.start), 0, 1), stage = stageOf(p), much = ease(p, 0.16, 0.34) * (1 - ease(p, 0.62, 0.76)), wide = b.to - b.from;
    b.foam.visible = much > 0.01; if (b.foam.visible) { b.spots.forEach(([x, y, z, k, q], i) => { const on = clamp(much * 1.6 - q * 0.6, 0, 1), k2 = k * on * (1 + 0.07 * Math.sin(t * 2.2 + q * 40)); set(b.foam, i, x, y, z, k2, k2 * 0.8, k2); }); b.foam.instanceMatrix.needsUpdate = true; }
    b.rain.visible = stage === "rinse"; if (b.rain.visible) { b.falls.forEach(([u, v, q], i) => { const f = (q + t * 1.7) % 1; set(b.rain, i, b.x - 0.35 + (u - 0.5) * wide * 0.85, 2.4 - f * 2.1, b.z + v * 0.95, 1); }); b.rain.instanceMatrix.needsUpdate = true; }
    b.brush.visible = stage === "foam"; if (b.brush.visible) { const u = 0.5 + 0.46 * Math.sin(t * 0.9 + b.x + b.z); b.brush.position.set(b.from + wide * u, b.top + 0.16 - 0.35 * Math.abs(u - 0.45), b.z); b.brush.rotation.z = -t * 6; }
    // The workers walk along the car and rub. When it is done they stand next to it and wave it off.
    b.men.forEach((m, i) => { const near = i !== 1, e = near ? 1 : -1, off = i === 2 ? 1.05 : 0, walk = stage === "done" ? 0.9 : Math.sin(t * 0.55 + i * 2 + c.bay) * 0.62 + off; m.position.set(b.x + 0.35 + walk, (stage === "done" ? 0 : Math.abs(Math.sin(t * 5 + i)) * 0.035) + 0.02, b.z + e * 1.12); m.rotation.y = stage === "done" ? 0.8 : e > 0 ? Math.PI + Math.sin(t * 5 + i) * 0.22 : Math.sin(t * 5 + i) * 0.22; });
    b.glints.visible = p > 0.8; if (b.glints.visible) { for (let i = 0; i < 5; i++) { const [x, y, z] = b.spots[(i * 17 + 3) % b.spots.length] ?? [b.x, b.top, b.z], k = calm ? 0.09 : Math.max(0, Math.sin(t * 2 + i * 1.7)) * 0.13; set(b.glints, i, x, y + 0.08, z, k * 0.35, k, k * 0.35); } b.glints.instanceMatrix.needsUpdate = true; }
  }
  const lost = (e) => e.preventDefault(), back = () => { renderer.shadowMap.needsUpdate = true; dirty = true; }; canvas.addEventListener("webglcontextlost", lost); canvas.addEventListener("webglcontextrestored", back);
  const resize = () => { const a = canvas.clientWidth, b = canvas.clientHeight; if (!a || !b) return false; if (a !== w || b !== h || renderer.getPixelRatio() !== ratio) { w = a; h = b; renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); dirty = true; } return true; };
  const look = () => {
    const a = THREE.MathUtils.degToRad(45 + yaw), t = THREE.MathUtils.degToRad(tilt), high = Math.max(13.8, (22.6 * h) / w) / zoom, away = high / 2 / Math.tan(THREE.MathUtils.degToRad(10)), mid = new THREE.Vector3(-0.4, 1.1, 0); mid.x += Math.cos(a) * side; mid.z -= Math.sin(a) * side;
    cam.aspect = w / h; cam.position.set(Math.sin(a) * Math.cos(t), Math.sin(t), Math.cos(a) * Math.cos(t)).multiplyScalar(away).add(mid); cam.lookAt(mid); cam.near = away * 0.4; cam.far = away * 2 + 30; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const key = [w, h, yaw, tilt, zoom, side].join(); if (key !== view) { view = key; onView?.(BAYS.map(([x, z]) => { const v = new THREE.Vector3(x - 0.35, 2.95, z).project(cam); return { x: (v.x + 1) / 2, y: (1 - v.y) / 2 }; })); }
  };
  return {
    /** The name on the sign, or nothing for the first one. */
    name(text) { rename(ground, text); },
    /** The cars in the bays. A car keeps its place until it is not in the list anymore.
     * @param {{ bay: number; id: number; model: string; paint: string; crew: number; start: number; end: number }[]} cars */
    show(cars) { list = cars; bays.forEach((b, i) => { const c = cars.find((q) => q.bay === i + 1); if (b && (!c || c.id !== b.id)) leave(i); else if (b && c) b.c = c; }); dirty = true; },
    /** Draws one moment. `now` is the clock of the game. On a slow machine it draws less sharp, and in the end only now and then. @param {number} now @param {number} frame */
    draw(now, frame) {
      if (gone || !resize()) return; const gap = frame - last; last = frame; if (gap > 0 && gap < 4000 && drawn > 6 && !built) { slow = slow * 0.9 + gap * 0.1; if (slow > 40 && ratio > 0.8) { ratio = Math.max(0.8, ratio * 0.8); slow = 24; } }
      if (!dirty && (calm || slow > 130) && frame - drawnAt < 1500) return; drawnAt = frame; drawn++; dirty = false;
      // One new car a frame, so that ten at once do not stop the game.
      const next = list.find((c) => !bays[c.bay - 1]); built = !!next; if (next) { bays[next.bay - 1] = bring(next); dirty = true; }
      look(); renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.clear(); renderer.render(scene, cam);
      renderer.outputColorSpace = THREE.LinearSRGBColorSpace; eye.copy(cam.position).normalize(); live.skinned.value = 0; for (const b of bays) if (b) { wearLook(b.s, { model: b.c.model, paint: b.c.paint, lift: 0 }); renderer.render(b.own, cam); }
      for (const b of bays) if (b) play(b, now); renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.render(front, cam);
      canvas.dataset.cars = String(bays.filter(Boolean).length); canvas.dataset.frames = String(drawn);
    },
    /** Follows a finger: degrees to the side and up. */
    drag(x, y) { yaw = clamp(yaw - x, -52, 52); tilt = clamp(tilt + y, 14, 62); dirty = true; },
    zoom(k) { zoom = clamp(zoom * k, 1, 3.2); if (zoom === 1) side = 0; dirty = true; return zoom; },
    home() { yaw = 0; tilt = 31; zoom = 1; side = 0; dirty = true; },
    dispose() { gone = true; canvas.removeEventListener("webglcontextlost", lost); canvas.removeEventListener("webglcontextrestored", back); bays.forEach((_, i) => leave(i)); ground.traverse((m) => m.geometry?.dispose()); for (const x of trash) x.dispose(); renderer.dispose(); },
  };
}
