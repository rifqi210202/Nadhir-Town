// The engine bench in 3D, drawn by the graphics card of the player. Loaded only when somebody builds an engine. The shapes are in parts.js.
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { buildEngine, clear } from "./parts.js";

/** Light for the bench and for the pictures of render.mjs. */
export function stage(renderer, size = 1024) {
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 0.9;
  const scene = new THREE.Scene(), maker = new THREE.PMREMGenerator(renderer), room = new RoomEnvironment(), map = maker.fromScene(room, 0.04); maker.dispose(); room.dispose?.(); scene.environment = map.texture; scene.environmentIntensity = 0.75;
  const sun = new THREE.DirectionalLight("#fff3df", 2.1), k = sun.shadow; sun.position.set(2.5, 6, 4.5); sun.castShadow = true; k.mapSize.set(size, size); Object.assign(k.camera, { left: -3.2, right: 3.2, top: 3.2, bottom: -3.2, near: 1, far: 16 }); k.bias = -0.0008; k.normalBias = 0.02; k.radius = 4; const cool = new THREE.DirectionalLight("#a9d4ff", 0.8); cool.position.set(-4, 2, -3); scene.add(sun, cool, new THREE.HemisphereLight("#ffffff", "#7d8a96", 0.5));
  return { scene, done: () => { map.dispose(); sun.shadow.map?.dispose(); } };
}
/** The round table the engine stands on. */
export function table(e) {
  const g = new THREE.Group(), r = e.reach + 0.12, y = e.low - 0.1, add = (geo, color, at, rough = 0.6, metal = 0.1) => { const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal })); m.position.set(...at); m.castShadow = m.receiveShadow = true; g.add(m); };
  add(new THREE.CylinderGeometry(r, r + 0.03, 0.12, 72), "#33506e", [0, y - 0.06, 0], 0.5, 0.2); add(new THREE.CylinderGeometry(r + 0.045, r + 0.045, 0.05, 72), "#ffc21a", [0, y - 0.09, 0]); add(new THREE.CylinderGeometry(r * 0.93, r * 0.93, 0.012, 72), "#46698c", [0, y + 0.004, 0], 0.7);
  for (const x of [-1, 1]) for (const z of [-1, 1]) { const h = -0.27 - y; add(new THREE.CylinderGeometry(0.04, 0.055, h, 18), "#e23a2a", [x * (e.half - 0.16), y + h / 2, z * 0.4], 0.4, 0.2); }
  return g;
}
const PULL = { crank: 0, pistons: 0, pan: 4, head: 0, cams: 14, belt: 52, plugs: 4, cover: 0, intake: -8, exhaust: -14, fan: 46 };   // which way to look while a part goes on
const ease = (t) => 1 - (1 - t) ** 3;

/** Throws when the browser has no WebGL. `calm` leaves out the flying and the turning.
 * @param {HTMLCanvasElement} canvas @param {{ calm?: boolean, onTurn?: (angle: number) => void }} [options] */
export function createBench(canvas, { calm = false, onTurn } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true }); renderer.setClearColor(0, 0); const { scene, done } = stage(renderer), cam = new THREE.PerspectiveCamera(24, 1, 0.1, 60), floor = new THREE.Group(); scene.add(floor);
  let e = null, stand = null, on = [], fly = null, yaw = -28, tilt = 24, goal = null, speed = 0, hold = false, dirty = true, frame = 0, last = 0, gone = false, running = null, angle = 0.5, puffs = [];
  const smoke = new THREE.SphereGeometry(0.09, 14, 10);
  const paint = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h || !e) return; const ratio = Math.min(2, window.devicePixelRatio || 1); if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) renderer.setSize(Math.round(w * ratio), Math.round(h * ratio), false);
    const t = THREE.MathUtils.degToRad(tilt), a = THREE.MathUtils.degToRad(yaw), mid = 0.38, v = Math.tan(THREE.MathUtils.degToRad(12)), away = Math.max((e.reach * 1.1) / (v * Math.min(1.9, w / h)), 1.42 / v) + e.reach * 0.35; cam.aspect = w / h; cam.position.set(Math.sin(-a) * Math.cos(t) * away, mid + Math.sin(t) * away, Math.cos(a) * Math.cos(t) * away); cam.lookAt(0, mid, 0); cam.updateProjectionMatrix(); renderer.render(scene, cam);
  };
  const step = (now) => {
    frame = 0; if (gone) return; const dt = Math.min(50, now - last) / 1000; last = now;
    if (fly) { fly.t = Math.min(1, fly.t + dt / 0.75); e.away(fly.part, 1 - ease(fly.t)); dirty = true; if (fly.t === 1) fly = null; }
    if (!hold && goal !== null) { yaw += (goal - yaw) * (1 - Math.exp(-dt * 5)); if (Math.abs(goal - yaw) < 0.3) { yaw = goal; goal = null; } dirty = true; } else if (!hold && speed) { speed *= Math.exp(-dt * 4); yaw += speed * dt; if (Math.abs(speed) < 2) speed = 0; dirty = true; }
    if (running) { running.t += dt; const rev = running.rev(running.t); angle += dt * (3 + rev * 16); e.turnTo(angle); floor.position.set(0, Math.sin(running.t * 61) * 0.004 * (0.4 + rev), Math.sin(running.t * 47) * 0.003); dirty = true;
      if ((running.next -= dt) < 0) { running.next = 0.16 - rev * 0.09; for (const p of e.tails) { const m = new THREE.Mesh(smoke, new THREE.MeshBasicMaterial({ color: "#dfe7ee", transparent: true, opacity: 0.5, depthWrite: false })); m.position.copy(p); m.userData.t = 0; floor.add(m); puffs.push(m); } } if (running.t > running.long) { running = null; floor.position.set(0, 0, 0); } }
    if (puffs.length) { dirty = true; puffs = puffs.filter((m) => { m.userData.t += dt; const t = m.userData.t; m.position.x -= dt * 0.7; m.position.y += dt * 0.35; m.scale.setScalar(0.6 + t * 2.2); m.material.opacity = Math.max(0, 0.45 - t * 0.5); if (t < 0.9) return true; floor.remove(m); m.material.dispose(); return false; }); }
    if (dirty) { dirty = false; paint(); onTurn?.(((Math.round(yaw) % 360) + 360) % 360); } if (fly || goal !== null || speed || running || puffs.length) wake();
  };
  const wake = () => { if (!frame && !gone) { frame = requestAnimationFrame(step); } }, stir = () => { dirty = true; wake(); };
  const watch = new ResizeObserver(stir); watch.observe(canvas); const lost = (x) => x.preventDefault(), back = () => stir(); canvas.addEventListener("webglcontextlost", lost); canvas.addEventListener("webglcontextrestored", back);
  const drop = (g) => g?.traverse((o) => o.geometry?.dispose());
  return {
    /** Which engine, and what is on it. A part that is new since the last time flies in. @param {string} kind @param {string[]} list */
    show(kind, list) {
      if (e?.kind !== kind) { if (e) { floor.remove(e.all); drop(e.all); } fly = null; e = { ...buildEngine(kind), kind }; stand = table(e); e.all = new THREE.Group(); e.all.add(stand, e.body, ...Object.values(e.parts)); floor.add(e.all); on = [...list]; }
      if (fly) { e.away(fly.part, 0); fly = null; } const fresh = list.filter((x) => !on.includes(x)); for (const [id, g] of Object.entries(e.parts)) g.visible = list.includes(id);
      if (fresh.length === 1 && !calm) { fly = { part: fresh[0], t: 0 }; e.away(fresh[0], 1); if (!hold) goal = -28 + (PULL[fresh[0]] ?? 0) + Math.round((yaw + 28) / 360) * 360; } on = [...list]; last = performance.now(); stir();
    },
    /** Starts it. `rev` gives the speed, 0 to 1, for a time in seconds. @param {(t: number) => number} rev @param {number} long */
    run(rev, long) { if (calm) { e.turnTo((angle += 1)); stir(); return; } running = { t: 0, rev, long, next: 0 }; last = performance.now(); wake(); },
    drag(x, y) { hold = true; goal = null; speed = 0; yaw += x; tilt = Math.min(62, Math.max(4, tilt + y)); stir(); },
    release(v = 0) { hold = false; speed = Math.max(-400, Math.min(400, v)); last = performance.now(); wake(); },
    turnBy(x) { speed = 0; if (calm) { yaw += x; goal = null; } else goal = (goal ?? yaw) + x; last = performance.now(); stir(); },
    dispose() { gone = true; cancelAnimationFrame(frame); watch.disconnect(); canvas.removeEventListener("webglcontextlost", lost); canvas.removeEventListener("webglcontextrestored", back); if (e) drop(e.all); smoke.dispose(); done(); clear(); renderer.dispose(); },
  };
}
