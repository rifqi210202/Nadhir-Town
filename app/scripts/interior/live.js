// The interior shop while it works, which is the audio shop of scripts/audio/live.js in another house, and the cabin of a real car: the roof swings open to the far side, and inside is everything that was fitted, in its own material and color.
// Drawn by the graphics card of the player and loaded only when the shop is opened.
import * as THREE from "three";
import { createAudioShop } from "../audio/live.js";
import { mirror } from "../audio/gear.js";
import { bodyOf } from "../cars/models.js";
import { drop, makeStand, skinOf, wearLook } from "../cars/live.js";
import { detail, eye, ghost, layer, live } from "../cars/build.js";
import { ball, group } from "../towns/toys.js";
import { cabin, piece } from "./parts.js";
import { melt, shop, SHIRTS, TINTS } from "./room.js";

const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), rad = THREE.MathUtils.degToRad;
/** A sparkle that rises from a car that is ready. */
const spark = (c) => group([0, 1, 2].map((i) => ball(0.09, c, [0, 0.12, 0], { s: [i === 0 ? 1.6 : 0.34, i === 1 ? 1.6 : 0.34, i === 2 ? 1.6 : 0.34] })));
const KIT = { room: shop, piece: (c) => piece(c.item, { mat: c.mat, hex: c.color }), high: (c) => ({ seat: 0.62, wheel: 0.72, dash: 0.7, door: 0.72, roof: 0.68, full: 0.6 })[c.item] ?? 0.78, sign: () => ["#ffd23f", "#ffffff", "#ff8fb0", "#ffcf52"].map(spark), tints: TINTS, shirts: SHIRTS };
/** Throws when the browser has no WebGL. `item` is the part, `mat` its material and `color` its color. @param {HTMLCanvasElement} canvas @param {{ calm?: boolean; onView?: (spots: { x: number; y: number }[]) => void }} [o] */
export const createInteriorShop = (canvas, o = {}) => createAudioShop(canvas, { ...o, kit: KIT });

/** From where a part is seen best: how far around the car (0 is from the side, plus is towards the nose), how high, and how much of the car is in the picture. */
const views = { all: [24, 34, 0.84], seat: [34, 38, 1.35], wheel: [-56, 38, 2.3], dash: [-48, 42, 1.8], door: [8, 30, 1.6], floor: [-24, 66, 1.8], roof: [10, 12, 1.15], lamp: [-24, 36, 1.35], full: [24, 36, 1] };
const holeIn = (m, room) => { m.uniforms.room = { value: new THREE.Vector4(room.x0, room.x1, room.half, room.sill) }; m.fragmentShader = m.fragmentShader.replace("void main(){", "uniform vec4 room; void main(){ if (p.x > room.x && p.x < room.y && abs(p.z) < room.z && p.y > room.w) discard;"); m.needsUpdate = true; };
const cutAt = (m, belt) => { m.uniforms.cutAt = { value: belt }; m.fragmentShader = m.fragmentShader.replace("void main(){", "uniform float cutAt; void main(){ if (p.y < cutAt) discard;"); m.needsUpdate = true; };

/** The cabin of one car. Throws when the browser has no WebGL.
 * @param {HTMLCanvasElement} canvas @param {{ calm?: boolean }} [o] */
export function createCabin(canvas, { calm = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); renderer.autoClear = false; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.setClearColor(0, 0); detail.value = 700; layer.value = 9; ghost.value = 0; live.whirl.value = 0;
  const outside = new THREE.Scene(), inside = new THREE.Scene(), cam = new THREE.PerspectiveCamera(20, 1, 0.5, 60), shine = mirror(renderer), hinge = new THREE.Group(), under = new THREE.Group(), sun = new THREE.DirectionalLight("#fff3dc", 2.3), rim = new THREE.DirectionalLight("#cfe0ff", 0.9), sky = new THREE.HemisphereLight("#f4f8ff", "#c9bba8", 1.5);
  inside.environment = shine; sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -1.7, right: 1.7, top: 1.7, bottom: -1.7, near: 1, far: 12 }); sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.012; sun.shadow.radius = 4; sun.position.set(2.2, 5.4, 3.2); rim.position.set(-3, 3, -2); inside.add(sun, sun.target, rim, sky, under);
  let stand = null, room = null, look = null, skin = null, made = null, model = "", kit = "", wore = "", part = "all", open = calm ? 1 : 0, yaw = 24, tilt = 34, zoom = 1, near = 1, target = new THREE.Vector3(0, 0.8, 0), goal = null, dusk = 0, held = false, dirty = true, gone = false, ratio = Math.min(2, window.devicePixelRatio || 1), slow = 0, last = 0, at = -9999, drawn = 0, w = 0, h = 0;
  const strip = () => { if (made) { for (const g of [made.a, made.b]) { g.removeFromParent(); g.traverse((q) => q.geometry?.dispose()); } made = null; } }, leave = () => { strip(); if (stand) { outside.remove(stand.all); drop(stand.all); drop(hinge); hinge.clear(); stand = null; } };
  /** Takes the roof off its car and hangs it on a hinge along the far side, and cuts the body open under it. */
  function enter(two) {
    const c = bodyOf(look.model), k = c.cabin, belt = k.belt; stand = makeStand(look.model); wearLook(stand, look); const [body, top, dark] = stand.up.children; stand.all.updateMatrixWorld(true); dark.visible = false;
    room = { x0: Math.max(k.roof[0][0] + 0.06, c.ends[0] + 0.12), x1: k.roof.at(-1)[0] - 0.05, half: k.half - 0.1, foot: c.sill + 0.12, belt: belt - 0.05, sill: c.sill + 0.2, two };
    // The wheels as they stand in the body: middle, radius, and how far in they reach.
    room.arches = stand.wheels.map((m) => { const b = new THREE.Box3().setFromObject(m); return [(b.min.x + b.max.x) / 2, (b.min.y + b.max.y) / 2, (b.max.y - b.min.y) / 2, Math.min(Math.abs(b.min.z), Math.abs(b.max.z)) - 0.03]; });
    // How high the roof is over every point of the car, read from the shape itself.
    const q = top.geometry.attributes.position, high = new Map(); for (let i = 0; i < q.count; i++) { const x = Math.round(q.getX(i) / 0.05), y = q.getY(i); if (Math.abs(q.getZ(i)) < 0.05 && y > (high.get(x) ?? 0)) high.set(x, y); } const peak = Math.max(...high.values());
    room.ceiling = [...high].sort((a, b) => a[0] - b[0]).filter(([, y]) => y > belt + (peak - belt) * 0.72).map(([x, y]) => [x * 0.05, y, k.half * (1 - (1 - k.tumble) * 0.9) - 0.07]);
    hinge.position.set(0, belt, -k.half); const box = new THREE.Box3(), up = [top], onRoof = (m) => { box.setFromObject(m); const x = (box.min.x + box.max.x) / 2; return box.min.y > belt + 0.12 && x > k.roof[0][0] - 0.12 && x < k.roof.at(-1)[0]; };
    for (const m of [...stand.up.children]) if (m.isMesh && m !== body && m !== top && m !== dark && onRoof(m)) up.push(m); for (const g of Object.values(stand.kits)) if (g.visible) for (const m of [...g.children]) if (onRoof(m)) up.push(m);
    for (const m of up) { m.position.sub(hinge.position); hinge.add(m); } holeIn(body.material, room); cutAt(top.material, belt + 0.004); stand.up.add(hinge); outside.add(stand.all); under.position.copy(hinge.position);
  }
  const aim = (id) => { const v = views[id] ?? views.all, s = made?.spots[id]; return { yaw: v[0], tilt: v[1], near: v[2], at: s ? new THREE.Vector3(s[0], id === "roof" ? s[1] + 0.5 : s[1], s[2]) : new THREE.Vector3(0, 1.12, -0.2) }; };
  const settle = () => { if (!goal) return; yaw = goal.yaw; tilt = goal.tilt; near = goal.near; target.copy(goal.at); goal = null; dirty = true; };
  return {
    /** The car and what is in it: { mat, hex } for every place that was redone.
     * `two`: the engine sits behind the front seats, so there is no bench.
     * @param {{ look: { model: string; paint: string; rim?: string; body?: string; lights?: string; tires?: string; film?: string; neon?: string }; two?: boolean; skin?: HTMLCanvasElement | null; wear: Record<string, { mat: string; hex: string }> }} what */
    show(what) {
      look = { lift: 0, ...what.look, neon: undefined }; const now = `${look.model} ${look.body ?? ""}`; if (now !== kit) { leave(); kit = now; model = look.model; wore = ""; enter(what.two); }
      skin?.dispose(); skin = what.skin ? skinOf(what.skin) : null; const key = JSON.stringify(what.wear); if (key !== wore) { wore = key; strip(); const m = cabin(room, what.wear), a = melt(m.inside), b = melt(m.lid); for (const g of [a, b]) for (const q of g.children) q.castShadow = q.receiveShadow = true; b.position.set(0, -under.position.y, -under.position.z); inside.add(a); under.add(b); made = { a, b, spots: m.spots }; m.inside.traverse((q) => q.geometry?.dispose()); m.lid.traverse((q) => q.geometry?.dispose()); }
      if (!drawn) { goal = aim(part); settle(); } dirty = true;
    },
    /** Glides to the best view of a part, or of the whole car. @param {string} id */
    focus(id) { part = views[id] ? id : "all"; zoom = 1; goal = aim(part); if (calm) settle(); dirty = true; },
    /** @param {number} frame */
    draw(frame) {
      const a = canvas.clientWidth, b = canvas.clientHeight; if (gone || !stand || !a || !b) return; const dt = Math.min(0.1, (frame - last) / 1000); if (drawn > 6 && frame - last < 4000 && dirty) { slow = slow * 0.9 + (frame - last) * 0.1; if (slow > 40 && ratio > 1) { ratio = Math.max(1, ratio * 0.8); slow = 24; w = 0; } } last = frame;
      if (slow > 200) { open = 1; settle(); } if (open < 1) { open = Math.min(1, open + dt * 0.9); dirty = true; }
      if (goal && !held) { const k = 1 - Math.exp(-dt * 5); yaw += (goal.yaw - yaw) * k; tilt += (goal.tilt - tilt) * k; near += (goal.near - near) * k; target.lerp(goal.at, k); dirty = true; if (Math.abs(goal.yaw - yaw) < 0.2 && target.distanceTo(goal.at) < 0.004 && Math.abs(goal.near - near) < 0.01) settle(); }
      const dark = part === "lamp" && look && made ? 1 : 0; if (Math.abs(dark - dusk) > 0.01) { dusk += (dark - dusk) * (calm || slow > 200 ? 1 : Math.min(1, dt * 4)); dirty = true; }
      if (!dirty && frame - at < 2500) return; at = frame; drawn++; dirty = false; if (a !== w || b !== h) { w = a; h = b; renderer.setPixelRatio(ratio); renderer.setSize(a, b, false); }
      const t = rad(tilt), y = rad(yaw), high = Math.max(2.6, (3.5 * h) / w) / near / zoom, away = high / 2 / Math.tan(rad(10)); cam.aspect = w / h; cam.position.set(Math.sin(y) * Math.cos(t), Math.sin(t), Math.cos(y) * Math.cos(t)).multiplyScalar(away).add(target); cam.lookAt(target); cam.near = away * 0.2; cam.far = away * 2 + 8; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
      const ease = open * open * (3 - 2 * open); hinge.rotation.x = under.rotation.x = -rad(76) * ease; sun.intensity = 2.3 * (1 - dusk * 0.78); rim.intensity = 0.9 * (1 - dusk * 0.6); sky.intensity = 1.5 * (1 - dusk * 0.72); inside.environmentIntensity = 0.5 * (1 - dusk * 0.7);
      renderer.clear(); renderer.outputColorSpace = THREE.LinearSRGBColorSpace; eye.copy(cam.position).sub(target).normalize(); wearLook(stand, look); live.paint.value.multiplyScalar(1 - dusk * 0.5); live.skin.value = skin; live.skinned.value = skin ? 1 : 0; renderer.render(outside, cam); live.skinned.value = 0; renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.render(inside, cam);
      canvas.dataset.frames = String(drawn); canvas.dataset.model = model; canvas.dataset.wear = wore; canvas.dataset.part = part;
    },
    hold(on) { held = on; if (on) goal = null; },
    /** Follows a finger: degrees to the side and up. */ drag(x, y) { yaw = clamp(yaw - x, -78, 78); tilt = clamp(tilt + y, 6, 75); dirty = true; },
    zoom(k) { zoom = clamp(zoom * k, 0.6, 2.6); dirty = true; }, home() { part = "all"; zoom = 1; goal = aim("all"); if (calm) settle(); dirty = true; },
    dispose() { gone = true; leave(); skin?.dispose(); live.skin.value = null; live.skinned.value = 0; shine.dispose(); renderer.dispose(); },
  };
}
