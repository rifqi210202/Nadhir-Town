// A dealer in 3D: the building of the brand with its service bay and its gate, to look around in, and the ring road around it for a test drive.
// Drawn by the graphics card of the player, and loaded only when a dealer shows it.
import * as THREE from "three";
import { boardsOf, drop, makeStand, skinOf, wearLook } from "../cars/live.js";
import { ARC, blur, seen } from "../cars/roll.js";
import { detail, eye, ghost, layer, live } from "../cars/build.js";
import { sign, word } from "../school/live.js";
import { arms, mechanic, site, SITE, wrench } from "./parts.js";
import { VIEWS, viewFrom } from "./views.js";

/** The owner wants the picture to stay sharp, also on a slow device: so this never goes down by itself, unlike in the other driving games. */
const sharp = () => Math.min(2, Math.max(1, window.devicePixelRatio || 1));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = (t) => t * t * (3 - 2 * t);
/** A car with all that is on it: parts, livery and number plate. @typedef {{ look: { model: string; paint: string; rim?: string; lift?: number }; skin?: HTMLCanvasElement | null; plate?: HTMLCanvasElement | null; spots?: Record<string, number[]> }} Dressed */
/** Throws when the browser has no WebGL. Then soft.js draws the same place.
 * @param {HTMLCanvasElement} canvas
 * @param {{ dealer: { id: string; color: string; electric: boolean }; track: any; picture: string; words: { bay: string; gate: string }; calm?: boolean }} o */
export function createDealer(canvas, { dealer, track, picture, words, calm = false }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true }); renderer.autoClear = false; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true; /* As sharp as the showroom: the car you drive is the car that stood there. */ detail.value = 700; layer.value = 9; ghost.value = 0; live.whirl.value = 0;
  const scene = new THREE.Scene(), front = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, 0.4, 420), trash = [], keep = (x) => (trash.push(x), x), sky = new THREE.Color("#9adcff"); scene.background = sky; scene.fog = new THREE.Fog(sky, 90, 260);
  const sunny = (s, cast) => { const sun = new THREE.DirectionalLight("#fff0d2", 2.3); sun.position.set(26, 40, 30); sun.castShadow = cast; const c = sun.shadow.camera; Object.assign(c, { left: -34, right: 34, top: 34, bottom: -34, near: 1, far: 130 }); sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.05; s.add(sun, new THREE.HemisphereLight("#eaf4ff", "#c8c8a8", 1.9)); }; sunny(scene, true); sunny(front, false);
  const paint = keep(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })), melt = (bag) => { const m = bag.mesh(paint); keep(m.geometry); return m; };
  const ground = melt(site({ ...dealer, track })); scene.add(ground);
  let ready = false; const far = keep(new THREE.TextureLoader().load(picture.replace(/^["']|["']$/g, ""), () => { ready = dirty = true; }, undefined, () => { ready = true; })); far.colorSpace = THREE.SRGBColorSpace; far.wrapS = THREE.MirroredRepeatWrapping; far.repeat.set(8, 0.8); far.offset.set(0, 0.2);
  const hills = new THREE.Mesh(keep(new THREE.CylinderGeometry(200, 200, 60, 64, 1, true)), keep(new THREE.MeshBasicMaterial({ map: far, side: THREE.BackSide, fog: false, transparent: true, opacity: 0.8 }))); hills.position.y = 24; scene.add(hills);
  for (const [text, [x, y, z, w, h]] of [[words.bay, SITE.signs.bay], [words.gate, SITE.signs.gate]].slice(dealer.id === "fair" ? 1 : 0)) { const m = sign(1024, Math.round((1024 * h) / w), word(text, "#0b3a73", "#ffd23f")); keep(m.map); keep(m); const f = new THREE.Mesh(keep(new THREE.PlaneGeometry(w, h)), m), back = new THREE.Mesh(keep(new THREE.BoxGeometry(w + 0.2, h + 0.2, 0.16)), keep(new THREE.MeshLambertMaterial({ color: "#ffffff" }))); f.position.set(x, z + h / 2, y + 0.18); back.position.set(x, z + h / 2, y + 0.08); scene.add(f, back); }
  const lift = melt(arms()), man = new THREE.Group(), tool = melt(wrench(dealer.color)); tool.position.set(0.27, 0.95, 0); man.add(melt(mechanic(dealer.color)), tool); lift.position.set(SITE.lift[0], 0.1, SITE.lift[1]); front.add(lift, man); for (const m of [lift, tool, man.children[0]]) m.castShadow = m.receiveShadow = false; if (dealer.id === "fair") lift.visible = man.visible = false;
  const spark = keep(new THREE.MeshBasicMaterial({ color: "#fff3b0" })), star = keep(new THREE.OctahedronGeometry(0.07)), glints = Array.from({ length: 10 }, () => { const m = new THREE.Mesh(star, spark); m.visible = false; front.add(m); return m; });

  // Cars have a scene of their own, because their paint is shared: each one is dressed and then drawn.
  const make = ({ look, skin, plate, spots: at }) => { const s = makeStand(look.model), own = new THREE.Scene(), g = new THREE.Group(); g.add(s.all); own.add(g); s.all.position.x = -(s.ends[0] + s.ends[1]) / 2; for (const w of s.wheels) w.rotation.order = "YXZ"; if (plate) for (const m of boardsOf(plate, s.spots ?? at ?? {})) s.up.add(m); return { look: { lift: 0, ...look }, skin: skin ? skinOf(skin) : null, s, own, g }; };
  const spots = { bay: null, lane: null }, clear = (c) => { drop(c.own); c.skin?.dispose(); }, swap = (k, car) => { const c = spots[k]; if ((c?.from ?? null) === car) return; if (c) clear(c); spots[k] = car ? Object.assign(make(car), { from: car }) : null; dirty = true; };
  let gone = false, dirty = true, slow = 0, last = 0, w = 0, h = 0, frames = 0, high = 0, busy = -1e9, spin = 0, yaw = null, up = 0, now = 0, pose = { ...VIEWS.home }, to = { ...VIEWS.home }, zoom = 1, turned = 0, dip = 0, moved = -1e9;
  let away = 0; const lost = (e) => { e.preventDefault(); away = performance.now(); }, found = () => { away = 0; renderer.shadowMap.needsUpdate = true; dirty = true; }; canvas.addEventListener("webglcontextlost", lost); canvas.addEventListener("webglcontextrestored", found);
  const resize = () => { const a = canvas.clientWidth, b = canvas.clientHeight; if (!a || !b) return false; const ratio = sharp(), W = Math.round(a * ratio), H = Math.round(b * ratio); if (canvas.width !== W || canvas.height !== H) { renderer.setSize(W, H, false); dirty = true; } w = a; h = b; return true; };
  const begin = (t) => { if (gone || !resize()) return -1; const dt = clamp((t - last) / 1000, 0, 0.1); if (++frames > 12 && t - last < 1000) slow = slow * 0.9 + dt * 0.1; last = now = t; return dt; };
  const base = () => { cam.updateProjectionMatrix(); cam.updateMatrixWorld(); renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.clear(); renderer.render(scene, cam); };
  const show = (c, whirl = 0) => { renderer.outputColorSpace = THREE.LinearSRGBColorSpace; wearLook(c.s, c.look); live.whirl.value = whirl; live.skin.value = c.skin; live.skinned.value = c.skin ? 1 : 0; c.g.updateMatrixWorld(); eye.copy(cam.position).sub(c.g.position).normalize(); renderer.render(c.own, cam); };
  const place = (c, x, y, z, a) => { c.g.position.set(x, y, z); /* its shadow stays on the floor */ c.s.all.children[0].position.y = -Math.max(0, y - 0.13); c.g.rotation.y = -a; }, workers = (t) => {
    const on = t - busy < 2600, p = (t - busy) / 2600; lift.position.y = 0.1 + high; man.position.set(SITE.lift[0] + (on ? 1.1 : 2.9), 0.1, SITE.lift[1] + (on ? 1.9 : 2.6)); man.rotation.y = on ? Math.PI + 0.5 : 0.25; tool.rotation.x = calm ? -0.5 : on ? -0.9 + Math.sin(t / 70) * 0.5 : -0.35 + Math.sin(t / 600) * 0.12; man.position.y = 0.1 + (calm || !on ? 0 : Math.abs(Math.sin(t / 140)) * 0.05);
    glints.forEach((m, i) => { m.visible = on && !calm; if (m.visible) { const q = (p * 6 + i / 10) % 1, a = i * 2.4; m.position.set(SITE.lift[0] + Math.cos(a) * q * 1.6, 0.9 + high + q * 0.9 - q * q * 1.6, SITE.lift[1] + 0.9 + Math.sin(a) * q); m.scale.setScalar(1.4 - q); m.rotation.y = t / 100 + i; } }); renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.render(front, cam); };
  return {
    /** Where the camera goes, and which cars stand in the bay and at the gate. A car that is given again as the same object is left alone. @param {{ view: "home" | "bay" | "lane"; bay?: Dressed | null; lane?: Dressed | null }} o */
    set({ view, bay = null, lane = null }) { if (to.name !== view) { to = { ...VIEWS[view] }; zoom = 1; turned = dip = 0; if (!frames || calm) pose = { ...to }; moved = now; } swap("bay", bay); swap("lane", lane); dirty = true; },
    /** The mechanic gets to work. */
    work() { busy = now || performance.now(); },
    /** Draws the place. On a slow machine only when something moved. @param {number} t */
    look(t) {
      const dt = begin(t); if (dt < 0) return; const on = t - busy < 2600, goal = spots.bay ? (on ? 1.55 : 0.75) : 0, still = Math.abs(goal - high) < 0.01 && t - moved > 900; if (!dirty && still && !on && (calm || (slow > 0.09 && frames % 40))) return; dirty = false; high += (goal - high) * (calm ? 1 : Math.min(1, dt * 3));
      const k = calm ? 1 : Math.min(1, dt * 5); for (const q of ["x", "y", "z", "yaw", "tilt", "wide"]) pose[q] += (to[q] - pose[q]) * k; const v = viewFrom(pose, w / h, turned, dip, zoom); cam.fov = v.fov; cam.aspect = w / h; cam.position.set(...v.at); cam.lookAt(...v.to); base();
      if (spots.lane) { const c = spots.lane; place(c, SITE.waits[0], 0.05, SITE.waits[1], Math.PI / 2); for (const q of c.s.wheels) q.rotation.set(0, 0, 0); show(c); } if (spots.bay) { place(spots.bay, SITE.lift[0], 0.12 + high, SITE.lift[1], Math.PI / 2); show(spots.bay); } workers(t); canvas.dataset.frames = String(frames);
    },
    /** One moment of the test drive with the car that stands at the gate. @param {{ now: number; x: number; z: number; h: number; v: number; steer: number; above: boolean }} f */
    draw(f) {
      const dt = begin(f.now); if (dt < 0 || !spots.lane) return; const c = spots.lane; yaw ??= f.h; const turn = Math.atan2(Math.sin(f.h - yaw), Math.cos(f.h - yaw)); yaw += turn * (calm ? 1 : Math.min(1, dt * 3.6)); up += ((f.above ? 1 : 0) - up) * (calm ? 1 : Math.min(1, dt * 4)); const e = ease(up), narrow = clamp(1.5 - w / h, 0, 1), near = (1 - e) * (6.4 + narrow * 1.8) + e * (6 + narrow), tall = (1 - e) * (2.9 + narrow * 0.8) + e * (17 + narrow * 6), ahead = (1 - e) * 3.8 + e * 2;
      cam.fov = 50; cam.aspect = w / h; cam.position.set(f.x - Math.cos(yaw) * near, tall, f.z - Math.sin(yaw) * near); cam.lookAt(f.x + Math.cos(yaw) * ahead, 0.7, f.z + Math.sin(yaw) * ahead); base();
      const rate = f.v / c.s.wheelR; spin = (spin - seen(Math.abs(rate)) * Math.sign(rate) * dt) % (Math.PI * 2); c.s.wheels.forEach((q, i) => q.rotation.set(0, i > 1 ? -f.steer : 0, spin)); place(c, f.x, 0.05, f.z, f.h); wearLook(c.s, c.look); c.s.up.rotation.x = calm ? 0 : clamp(-f.steer * f.v * 0.014, -0.05, 0.05); if (spots.bay) { place(spots.bay, SITE.lift[0], 0.12 + high, SITE.lift[1], Math.PI / 2); show(spots.bay); } show(c, blur(Math.abs(rate)) * ARC); workers(f.now); canvas.dataset.frames = String(frames);
    },
    drag(x, y) { turned = clamp(turned - x, -60, 60); dip = clamp(dip + y, -14, 34); dirty = true; }, zoom(k) { zoom = clamp(zoom * k, 0.8, 4); dirty = true; }, home() { zoom = 1; turned = dip = 0; dirty = true; },
    get ready() { return ready; }, get ratio() { return sharp(); }, get lost() { return !!away && performance.now() - away > 1000; },
    dispose() { gone = true; canvas.removeEventListener("webglcontextlost", lost); canvas.removeEventListener("webglcontextrestored", found); for (const c of Object.values(spots)) if (c) clear(c); for (const x of trash) x.dispose(); live.whirl.value = 0; live.skin.value = null; live.skinned.value = 0; renderer.dispose(); },
  };
}
