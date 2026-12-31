// The car audio shop while it works: the room of parts.js, the real cars in the bays, the gear on a cart next to each, the team around them, and notes when a car is being tested.
// And one piece of gear by itself, that turns and follows a finger. Drawn by the graphics card of the player and loaded only when the shop is opened.
import * as THREE from "three";
import { drop, makeStand, skinOf, stockSkin, wearLook } from "../cars/live.js";
import { detail, eye, ghost, layer, live } from "../cars/build.js";
import { rename } from "../carwash/parts.js";
import { gear, mirror, studio } from "./gear.js";
import { BAYS, cart, cartAt, installer, light, melt, note, shop, SHIRTS, TINTS } from "./parts.js";

const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), SKINS = ["#e8b48c", "#c98d5c", "#f0c49a", "#a86c42"];
/** What happens at a part of the work from 0 to 1. */
export const stageOf = (p) => (p >= 1 ? "done" : p < 0.15 ? "unpack" : p < 0.45 ? "door" : p < 0.68 ? "dash" : p < 0.86 ? "trunk" : "test");
/** Where they stand then: along the car, next to it, and which way they look. */
const spots = { unpack: [1.05, 0.62, 0.7], door: [0.25, 1.06, Math.PI], dash: [0.75, 1.02, Math.PI + 0.5], trunk: [-1.95, 0.35, Math.PI / 2], test: [0.1, 1.2, Math.PI + 0.2], done: [1.15, 1.1, 0.8] };

/** What makes it the audio shop: the room, what stands on a cart, and what rises from a car that is ready. The interior shop has its own, see scripts/interior/live.js. */
const AUDIO = { room: shop, piece: (c) => gear(c.item, c.color, c.tier), high: (c) => (c.item === "full" ? 0.62 : 0.78), sign: () => ["#ff5f8a", "#ffd23f", "#25bcd4", "#ffffff"].map(note), tints: TINTS, shirts: SHIRTS };
/** Throws when the browser has no WebGL.
 * @param {HTMLCanvasElement} canvas
 * @param {{ calm?: boolean; kit?: any; onView?: (spots: { x: number; y: number }[]) => void }} [o] `onView` gets the place over every bay, as parts of the picture, whenever the camera moved. */
export function createAudioShop(canvas, { calm = false, onView, kit = AUDIO } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true }); renderer.autoClear = false; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true; detail.value = 420; layer.value = 9; ghost.value = 0; live.whirl.value = 0;
  const scene = new THREE.Scene(), front = new THREE.Scene(), cam = new THREE.PerspectiveCamera(20, 1, 1, 140), shine = mirror(renderer); scene.background = new THREE.Color("#86d45a"); scene.environment = front.environment = shine; scene.environmentIntensity = front.environmentIntensity = 0.35;
  const raw = kit.room(), ground = melt(raw); raw.traverse((m) => m.geometry?.dispose()); scene.add(ground); light(scene); light(front).castShadow = false;
  const bays = BAYS.map(() => null); let list = [], ratio = Math.min(2, window.devicePixelRatio || 1), slow = 0, last = 0, w = 0, h = 0, yaw = 0, tilt = 28, zoom = 1, side = 0, view = "", drawn = 0, drawnAt = -9999, dirty = true, gone = false, built = false;

  /** A car with its cart, its gear and whoever works on it. */
  function bring(c) {
    const s = makeStand(c.look.model), [x, z] = BAYS[c.bay - 1], own = new THREE.Scene(), mid = (s.ends[0] + s.ends[1]) / 2; s.all.position.set(x - mid, 0.03, z); own.add(s.all); own.updateMatrixWorld(true);
    const table = melt(cart(kit.tints[c.bay - 1])), box = new THREE.Group().add(melt(kit.piece(c))), man = melt(installer(kit.shirts[c.by % kit.shirts.length], SKINS[c.by % SKINS.length])), notes = kit.sign().map((q) => melt(q)), group = new THREE.Group().add(table, box, man, ...notes), [cx, cz] = cartAt(c.bay - 1);
    table.position.set(cx, 0.02, cz); box.position.set(cx, 0.79, cz); box.scale.setScalar(kit.high(c)); front.add(group);
    const skin = c.skin ? skinOf(c.skin) : /^(nc-|f1-)/.test(c.look.model) ? stockSkin(c.look.model) : null;
    return { key: c.key, c, s, own, skin, group, table, box, man, notes, top: new THREE.Box3().setFromObject(s.up).max.y, from: x + s.ends[0] - mid, x, z };
  }
  function leave(i) { const b = bays[i]; if (!b) return; front.remove(b.group); b.group.traverse((q) => { q.geometry?.dispose(); if (q.material?.map) { q.material.map.dispose(); q.material.dispose(); } }); b.skin?.dispose(); drop(b.own); bays[i] = null; dirty = true; }
  function play(b, now) {
    const c = b.c, t = calm ? 0 : now / 1000, p = clamp((now - c.start) / (c.end - c.start), 0, 1), stage = stageOf(p), [u, v, turn] = spots[stage], works = stage !== "done" && stage !== "test", there = stage === "trunk" ? b.from - 0.42 : b.x + u;
    b.man.position.set(there, 0.02 + (works ? Math.abs(Math.sin(t * 6 + c.bay)) * 0.02 : stage === "test" ? Math.abs(Math.sin(t * 5)) * 0.07 : 0), b.z + (stage === "trunk" ? v : v + 0.02)); b.man.rotation.y = turn + (works ? Math.sin(t * 5 + c.bay) * 0.12 : stage === "test" ? Math.sin(t * 5) * 0.25 : 0);
    // The gear waits on the cart, and is gone from it once it is in the car.
    b.box.visible = p < 0.86; b.box.rotation.y = 0.75 + (calm ? 0 : Math.sin(t * 0.8 + c.bay) * 0.5); b.box.position.y = 0.79;
    const loud = stage === "test" || stage === "done"; b.notes.forEach((m, i) => { m.visible = loud; if (!loud) return; const f = calm ? 0.2 + i * 0.2 : (t * 0.32 + i / 4) % 1, a = i * 1.6; m.position.set(b.x - 0.2 + Math.cos(a) * 0.5 + Math.sin(t * 1.7 + i) * 0.12, b.top + 0.1 + f * 1.15, b.z + Math.sin(a) * 0.4); m.rotation.y = TURN(yaw) + Math.sin(t + i) * 0.4; m.scale.setScalar(1.5 * Math.min(1, f * 5, (1 - f) * 4)); });
  }
  const TURN = (a) => THREE.MathUtils.degToRad(45 + a);
  const lost = (e) => e.preventDefault(), back = () => { renderer.shadowMap.needsUpdate = true; dirty = true; }; canvas.addEventListener("webglcontextlost", lost); canvas.addEventListener("webglcontextrestored", back);
  const resize = () => { const a = canvas.clientWidth, b = canvas.clientHeight; if (!a || !b) return false; if (a !== w || b !== h || renderer.getPixelRatio() !== ratio) { w = a; h = b; renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); dirty = true; } return true; };
  const look = () => {
    const a = TURN(yaw), t = THREE.MathUtils.degToRad(tilt), high = Math.max(10.8, (17.4 * h) / w) / zoom, away = high / 2 / Math.tan(THREE.MathUtils.degToRad(10)), mid = new THREE.Vector3(0.7, 1.5, -0.8); mid.x += Math.cos(a) * side; mid.z -= Math.sin(a) * side;
    cam.aspect = w / h; cam.position.set(Math.sin(a) * Math.cos(t), Math.sin(t), Math.cos(a) * Math.cos(t)).multiplyScalar(away).add(mid); cam.lookAt(mid); cam.near = away * 0.4; cam.far = away * 2 + 30; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const key = [w, h, yaw, tilt, zoom, side].join(); if (key !== view) { view = key; onView?.(BAYS.map(([x, z]) => { const v = new THREE.Vector3(x - 0.3, 2.6, z).project(cam); return { x: (v.x + 1) / 2, y: (1 - v.y) / 2 }; })); }
  };
  return {
    /** The name on the sign, or nothing for the first one. */
    name(text) { rename(ground, text); },
    /** The cars in the bays. A car keeps its place until it is not in the list anymore.
     * @param {{ key: string; bay: number; look: { model: string; paint: string; rim?: string; body?: string; lights?: string; tires?: string; film?: string; neon?: string }; skin?: HTMLCanvasElement | null; item: string; color: string; tier: 0 | 1 | 2; mat?: string; by: number; start: number; end: number }[]} cars */
    show(cars) { list = cars; bays.forEach((b, i) => { const c = cars.find((q) => q.bay === i + 1); if (b && c?.key !== b.key) leave(i); else if (b && c) b.c = c; }); dirty = true; },
    /** Draws one moment. `now` is the clock of the game. On a slow machine it draws less sharp, and in the end only now and then. @param {number} now @param {number} frame */
    draw(now, frame) {
      if (gone || !resize()) return; const gap = frame - last; last = frame; if (gap > 0 && gap < 4000 && drawn > 6 && !built) { slow = slow * 0.9 + gap * 0.1; if (slow > 40 && ratio > 0.8) { ratio = Math.max(0.8, ratio * 0.8); slow = 24; } }
      if (!dirty && (calm || slow > 130) && frame - drawnAt < 1500) return; drawnAt = frame; drawn++; dirty = false;
      const next = list.find((c) => !bays[c.bay - 1]); built = !!next; if (next) { bays[next.bay - 1] = bring(next); dirty = true; }
      look(); renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.clear(); renderer.render(scene, cam);
      renderer.outputColorSpace = THREE.LinearSRGBColorSpace; eye.copy(cam.position).normalize(); for (const b of bays) if (b) { wearLook(b.s, { lift: 0, ...b.c.look }); live.skin.value = b.skin; live.skinned.value = b.skin ? 1 : 0; renderer.render(b.own, cam); } live.skinned.value = 0;
      for (const b of bays) if (b) play(b, now); renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.render(front, cam);
      canvas.dataset.cars = String(bays.filter(Boolean).length); canvas.dataset.frames = String(drawn);
    },
    /** Follows a finger: degrees to the side and up. */
    drag(x, y) { yaw = clamp(yaw - x, -45, 45); tilt = clamp(tilt + y, 12, 60); dirty = true; },
    zoom(k) { zoom = clamp(zoom * k, 1, 3.2); if (zoom === 1) side = 0; dirty = true; return zoom; },
    /** Closer to one bay. */ bay(n) { zoom = 2; side = clamp((2.5 - n) * -2.3, -4, 4); dirty = true; },
    home() { yaw = 0; tilt = 28; zoom = 1; side = 0; dirty = true; },
    dispose() { gone = true; canvas.removeEventListener("webglcontextlost", lost); canvas.removeEventListener("webglcontextrestored", back); bays.forEach((_, i) => leave(i)); ground.traverse((m) => m.geometry?.dispose()); shine.dispose(); renderer.dispose(); },
  };
}

/** One piece of gear on a little stage. It turns by itself until a finger takes over. Throws when the browser has no WebGL.
 * @param {HTMLCanvasElement} canvas @param {{ calm?: boolean }} [o] */
export function createGear(canvas, { calm = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, 0.5, 20), shine = mirror(renderer), hold = new THREE.Group(); scene.environment = shine; scene.environmentIntensity = 0.7; studio(scene); scene.add(hold);
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.08, 0.08, 64), new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.35 })); plate.position.y = -0.05; plate.receiveShadow = true; scene.add(plate);
  let key = "", yaw = -0.45, tilt = 0.32, last = 0, gone = false, held = false, slow = 0, ratio = Math.min(3, window.devicePixelRatio || 1), w = 0, h = 0, at = -9999, drawn = 0, dirty = true;
  const empty = () => { hold.traverse((q) => { q.geometry?.dispose(); if (q.material?.map) { q.material.map.dispose(); q.material.dispose(); } }); hold.clear(); };
  return {
    /** @param {string} kind @param {string} color @param {0 | 1 | 2} tier */
    show(kind, color, tier) { const k = `${kind} ${color} ${tier}`; if (k === key) return; key = k; empty(); const m = melt(gear(kind, color, tier)), b = new THREE.Box3().setFromObject(m), c = b.getCenter(new THREE.Vector3()), s = b.getSize(new THREE.Vector3()), n = 1.42 / Math.max(s.x, s.z * 1.05, s.y * 1.25); m.position.set(-c.x, -b.min.y, -c.z); hold.add(m); hold.scale.setScalar(n); dirty = true; },
    /** @param {number} frame */
    draw(frame) {
      const a = canvas.clientWidth, b = canvas.clientHeight; if (gone || !a || !b) return; const dt = Math.min(0.1, (frame - last) / 1000); if (drawn > 4 && frame - last < 4000) { slow = slow * 0.9 + (frame - last) * 0.1; if (slow > 40 && ratio > 1) { ratio = Math.max(1, ratio * 0.75); slow = 24; w = 0; } } last = frame;
      if (!calm && !held && slow < 130) { yaw += dt * 0.5; dirty = true; } if (!dirty && frame - at < 2500) return; at = frame; drawn++; dirty = false;
      if (a !== w || b !== h) { w = a; h = b; renderer.setPixelRatio(ratio); renderer.setSize(a, b, false); cam.aspect = a / b; }
      hold.rotation.y = yaw; const d = Math.max(4.9, 5.4 / cam.aspect); cam.position.set(0, 0.5 + Math.sin(tilt) * d, Math.cos(tilt) * d); cam.lookAt(0, 0.44, 0); cam.updateProjectionMatrix(); renderer.render(scene, cam); canvas.dataset.gear = key;
    },
    hold(on) { held = on; }, drag(x, y) { yaw += x * 0.012; tilt = clamp(tilt + y * 0.006, 0.05, 1.1); dirty = true; },
    dispose() { gone = true; empty(); plate.geometry.dispose(); plate.material.dispose(); shine.dispose(); renderer.dispose(); },
  };
}
