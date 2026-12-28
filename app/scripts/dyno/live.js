// The dyno in 3D: your own car on rollers in a workshop. Drawn by the graphics card of the player and loaded only for a power test.
// The nose points to +x, and the wheels touch y = 0, which is the top of a low deck. The floor of the workshop lies under it.
import * as THREE from "three";
import { drop, makeStand, skinOf, wearLook } from "../cars/live.js";
import { ARC, blur, seen } from "../cars/roll.js";
import { detail, eye, ghost, layer, live } from "../cars/build.js";

const FLOOR = -0.24, ROLL = 0.14, APART = 0.2, WIDE = 1.32;
const sheet = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

/** Throws when the browser has no WebGL.
 * @param {HTMLCanvasElement} canvas
 * @param {{ car: { look: any; skin?: HTMLCanvasElement | null; plate?: HTMLCanvasElement | null; spots?: { nose?: number[]; tail?: number[] } }; drive: string; sign: string; calm?: boolean }} o `drive` is front, rear or all: those wheels stand on rollers. */
export function createDyno(canvas, { car, drive, sign, calm = false }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true }); renderer.autoClear = false; detail.value = 700; layer.value = 9; ghost.value = 0;
  const scene = new THREE.Scene(), own = new THREE.Scene(), cam = new THREE.PerspectiveCamera(34, 1, 0.3, 60), trash = [], keep = (x) => (trash.push(x), x); scene.background = new THREE.Color("#22344d");
  const sun = new THREE.DirectionalLight("#fff3dd", 1.9); sun.position.set(3, 8, 6); scene.add(sun, new THREE.HemisphereLight("#eaf4ff", "#55708c", 1.75));
  const matte = (color, more) => keep(new THREE.MeshLambertMaterial({ color, ...more })), glossy = (color, more) => keep(new THREE.MeshPhongMaterial({ color, shininess: 70, specular: "#8a9aab", ...more })), glow = (color, more) => keep(new THREE.MeshBasicMaterial({ color, ...more }));
  const box = keep(new THREE.BoxGeometry(1, 1, 1)), pole = keep(new THREE.CylinderGeometry(1, 1, 1, 24)), ball = keep(new THREE.SphereGeometry(1, 18, 12));
  const one = (shape, material, x, y, z, sx, sy, sz, to = scene) => { const m = new THREE.Mesh(shape, material); m.position.set(x, y, z); m.scale.set(sx, sy, sz); to.add(m); return m; };
  /** A round bar from one point to another. */
  const bar = (material, a, b, r, to = scene) => { const from = new THREE.Vector3(...a), end = new THREE.Vector3(...b), m = one(pole, material, 0, 0, 0, r, from.distanceTo(end), r, to); m.position.copy(from).add(end).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), end.sub(from).normalize()); return m; };
  const board = (map, x, y, z, w, h, turn = 0, light = true) => { keep(map); const m = one(keep(new THREE.PlaneGeometry(1, 1)), light ? glow("#ffffff", { map }) : matte("#ffffff", { map }), x, y, z, w, h, 1); m.rotation.y = turn; return m; };

  // The car first, because everything stands where its wheels are.
  const s = makeStand(car.look.model), mid = -(s.ends[0] + s.ends[1]) / 2, half = (s.ends[1] - s.ends[0]) / 2, axles = [s.wheels[0], s.wheels[2]].map((w) => w.position.x + mid), driven = [drive !== "front", drive !== "rear"], R = s.wheelR; s.all.position.x = mid; own.add(s.all);
  const skinned = car.skin ? keep(skinOf(car.skin)) : null; if (car.plate && car.spots) for (const [end, side] of [["nose", 1], ["tail", -1]]) if (car.spots[end]) { const [x, y, wide, high] = car.spots[end], face = new THREE.Mesh(new THREE.PlaneGeometry(wide, high), new THREE.MeshBasicMaterial({ map: keep(new THREE.CanvasTexture(car.plate)), transparent: true })); face.position.set(x + side * 0.012, y, 0); face.rotation.y = (side * Math.PI) / 2; s.up.add(face); }
  // Each axle blurs on its own: the ones that stand on the deck do not turn.
  const turn = [0, 0.4], fast = [0, 0]; s.wheels.forEach((q, k) => { q.onBeforeRender = () => { live.whirl.value = fast[k < 2 ? 0 : 1]; }; });

  // The workshop: a tiled floor, four walls with a colored band, and lamps.
  const tiles = keep(sheet(256, 256, (x) => { x.fillStyle = "#8b98a8"; x.fillRect(0, 0, 256, 256); x.fillStyle = "#808d9e"; x.fillRect(0, 0, 128, 128); x.fillRect(128, 128, 128, 128); x.strokeStyle = "rgb(40 55 75 / .35)"; x.lineWidth = 3; x.strokeRect(0, 0, 128, 128); x.strokeRect(128, 128, 128, 128); })); tiles.wrapS = tiles.wrapT = THREE.RepeatWrapping; tiles.repeat.set(9, 9);
  const floor = one(keep(new THREE.PlaneGeometry(1, 1)), glossy("#ffffff", { map: tiles, shininess: 40, specular: "#4b5c70" }), 0, FLOOR, 0, 18, 18, 1); floor.rotation.x = -Math.PI / 2;
  const brick = keep(sheet(512, 256, (x, w, h) => { x.fillStyle = "#dfe8f1"; x.fillRect(0, 0, w, h); x.strokeStyle = "rgb(120 145 170 / .4)"; x.lineWidth = 2; for (let j = 0; j < 8; j++) for (let i = -1; i < 8; i++) x.strokeRect(i * 64 + (j % 2) * 32, j * 32, 64, 32); })); brick.wrapS = brick.wrapT = THREE.RepeatWrapping; brick.repeat.set(4, 1.6);
  const wallM = matte("#ffffff", { map: brick }), red = glossy("#e2382e"), navy = glossy("#123f7a"), steel = glossy("#cfd8e1"), dark = glossy("#2a3442"), black = matte("#12171e"), yellow = glossy("#ffc21a");
  for (const [x, z, a] of [[0, -5, 0], [0, 7.5, Math.PI], [-7.5, 1.2, Math.PI / 2], [7.5, 1.2, -Math.PI / 2]]) { const g = new THREE.Group(), w = a % Math.PI ? 13 : 15.2; g.position.set(x, 0, z); g.rotation.y = a; scene.add(g); one(keep(new THREE.PlaneGeometry(1, 1)), wallM, 0, 2.1, 0, w, 4.9, 1, g); one(box, navy, 0, 0.18, 0.02, w, 0.84, 0.06, g); one(box, red, 0, 0.66, 0.02, w, 0.12, 0.08, g); one(box, steel, 0, 4.45, 0.05, w, 0.12, 0.14, g); }
  const roof = one(keep(new THREE.PlaneGeometry(1, 1)), matte("#9fb2c6"), 0, 4.55, 1.2, 15.2, 13, 1); roof.rotation.x = Math.PI / 2; for (const x of [-4, 0, 4]) for (const z of [-2.6, 2.6]) { one(box, steel, x, 4.42, z, 2.5, 0.1, 0.42); one(box, glow("#fffdf0"), x, 4.36, z, 2.3, 0.05, 0.28); }

  // The deck with its slots, and two rollers under every driven wheel.
  const slots = axles.filter((_, i) => driven[i]).sort((a, b) => a - b), len = half + 0.75, cutW = APART + ROLL + 0.06; let x0 = -len; const deck = (a, b) => { if (b - a < 0.02) return; one(box, dark, (a + b) / 2, FLOOR / 2 - 0.006, 0, b - a, -FLOOR - 0.012, WIDE * 2); };
  for (const q of slots) { deck(x0, q - cutW); x0 = q + cutW; one(box, black, q, FLOOR + 0.02, 0, cutW * 2, 0.03, WIDE * 2 - 0.1); for (const z of [-WIDE + 0.03, 0, WIDE - 0.03]) one(box, z ? yellow : dark, q, FLOOR / 2 - 0.05, z, cutW * 2, -FLOOR - 0.1, z ? 0.06 : 0.5); } deck(x0, len);
  const stripes = keep(sheet(512, 64, (x, w, h) => { x.fillStyle = "#ffc21a"; x.fillRect(0, 0, w, h); x.fillStyle = "#1a212b"; for (let i = -1; i < 9; i++) { x.beginPath(); x.moveTo(i * 64, h); x.lineTo(i * 64 + 32, h); x.lineTo(i * 64 + 64, 0); x.lineTo(i * 64 + 32, 0); x.fill(); } })); stripes.wrapS = THREE.RepeatWrapping; stripes.repeat.set(len / 1.1, 1);
  for (const z of [-1, 1]) { const m = one(box, glow("#ffffff", { map: stripes }), 0, -0.008, z * (WIDE + 0.05), len * 2, 0.02, 0.1); m.material.color.set("#d8dde3"); } for (const e of [-1, 1]) { const ramp = one(box, dark, e * (len + 0.42), FLOOR / 2 - 0.02, 0, 0.92, 0.05, WIDE * 1.7); ramp.rotation.z = -e * 0.27; }
  // Grooves on the rollers show that they turn.
  const grooves = keep(sheet(256, 64, (x, w, h) => { x.fillStyle = "#c3ccd6"; x.fillRect(0, 0, w, h); x.fillStyle = "#717e8d"; for (let i = 0; i < 8; i++) x.fillRect(i * 32, 0, 9, h); x.fillStyle = "#ff8a1e"; x.fillRect(0, 0, 18, h); })), face = keep(sheet(64, 64, (x) => { x.fillStyle = "#8d9aa8"; x.fillRect(0, 0, 64, 64); x.fillStyle = "#ff8a1e"; x.fillRect(28, 0, 8, 64); x.fillStyle = "#3a4654"; x.beginPath(); x.arc(32, 32, 9, 0, 7); x.fill(); }));
  const drumM = [glossy("#ffffff", { map: grooves }), glossy("#ffffff", { map: face }), glossy("#ffffff", { map: face })], drums = [], low = R - Math.sqrt((R + ROLL) ** 2 - APART ** 2);
  for (const q of slots) for (const e of [-1, 1]) for (const z of [-1, 1]) { const g = new THREE.Group(); g.position.set(q + e * APART, low, z * 0.77); const m = one(pole, drumM, 0, 0, 0, ROLL, 0.94, ROLL, g); m.rotation.x = Math.PI / 2; scene.add(g); drums.push(g); }
  // Blocks hold the wheels that stand still, and orange straps hold the car.
  axles.forEach((q, i) => { if (!driven[i]) for (const e of [-1, 1]) for (const z of [-0.78, 0.78]) { const w = one(box, yellow, q + e * (R * 0.86), 0.05, z, 0.16, 0.12, 0.24); w.rotation.z = e * 0.5; } });
  const strap = matte("#ff7a1a"); for (const e of [-1, 1]) for (const z of [-1, 1]) { const hook = [e * (half + 0.62), 0.02, z * 0.95]; bar(strap, [e * (half - 0.14), 0.24, z * 0.42], hook, 0.022); one(box, steel, hook[0], 0.02, hook[2], 0.14, 0.05, 0.14); }

  // A big fan in front of the car, turned a little so you look into it.
  const fan = new THREE.Group(); fan.position.set(half + 1.9, 0.62, -0.75); fan.rotation.y = -Math.PI / 2 + 0.3; scene.add(fan); const ring = one(keep(new THREE.TorusGeometry(0.72, 0.07, 12, 40)), red, 0, 0, 0, 1, 1, 1, fan); ring.scale.z = 2.2; for (const k of [0.24, 0.42, 0.58]) one(keep(new THREE.TorusGeometry(k, 0.009, 6, 32)), steel, 0, 0, 0.13, 1, 1, 1, fan); for (let i = 0; i < 4; i++) { const m = one(box, steel, 0, 0, 0.13, 1.4, 0.014, 0.014, fan); m.rotation.z = (i * Math.PI) / 4; }
  const blades = new THREE.Group(); fan.add(blades); for (let i = 0; i < 6; i++) { const g = new THREE.Group(); g.rotation.z = (i * Math.PI) / 3; const m = one(box, dark, 0.38, 0, 0, 0.56, 0.2, 0.02, g); m.rotation.x = 0.5; blades.add(g); } one(ball, yellow, 0, 0, 0.03, 0.13, 0.13, 0.1, blades); for (const q of [-1, 1]) bar(dark, [q * 0.5, -0.5, 0], [q * 0.62, -0.84, 0.1], 0.04, fan); one(box, dark, 0, -0.84, 0, 1.5, 0.06, 0.6, fan);
  // The hose that takes the exhaust away.
  const hose = new THREE.CatmullRomCurve3([[-half - 0.12, 0.2, 0.36], [-half - 0.7, 0.16, 0.36], [-half - 1.5, 0.1, -0.5], [-half - 1.7, 0.3, -2.6], [-half - 1.6, 1.6, -4.5], [-half - 1.6, 3.6, -4.75]].map((v) => new THREE.Vector3(...v))); one(keep(new THREE.TubeGeometry(hose, 70, 0.11, 12)), yellow, 0, 0, 0, 1, 1, 1); for (let i = 1; i < 46; i++) { const k = i / 46, m = one(keep(new THREE.TorusGeometry(0.115, 0.012, 6, 16)), dark, 0, 0, 0, 1, 1, 1); m.position.copy(hose.getPointAt(k)); m.lookAt(hose.getPointAt(k).add(hose.getTangentAt(k))); }

  // The big screen with the curve, on the wall behind the car.
  const view = document.createElement("canvas"); view.width = 1024; view.height = 512; const pen = view.getContext("2d"), map = new THREE.CanvasTexture(view); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8; one(box, black, 0.35, 2.52, -4.9, 5.6, 2.9, 0.12); board(map, 0.35, 2.52, -4.82, 5.36, 2.68);
  board(sheet(1024, 160, (x, w, h) => { x.fillStyle = "#e2382e"; x.fillRect(0, 0, w, h); x.strokeStyle = "#fff"; x.lineWidth = 10; x.strokeRect(9, 9, w - 18, h - 18); x.fillStyle = "#ffd23f"; x.textAlign = "center"; x.textBaseline = "middle"; x.font = '104px "Lilita One", sans-serif'; x.fillText(sign, w / 2, h * 0.54, w * 0.9); }), 7.4, 2.7, 0.6, 5.2, 0.82, -Math.PI / 2);
  // Things that belong in a workshop: a tool chest, tires, a desk with a screen, and an oil drum.
  const chest = new THREE.Group(); chest.position.set(-3.4, FLOOR, -4.3); scene.add(chest); one(box, red, 0, 0.62, 0, 1.3, 1.1, 0.62, chest); for (let i = 0; i < 4; i++) { one(box, dark, 0, 0.26 + i * 0.24, 0.315, 1.18, 0.02, 0.02, chest); one(box, steel, 0, 0.37 + i * 0.24, 0.33, 0.5, 0.035, 0.035, chest); } one(box, dark, 0, 1.2, 0, 1.36, 0.05, 0.68, chest);
  const rubber = matte("#1d2229"), tyre = keep(new THREE.TorusGeometry(0.27, 0.125, 12, 28)); for (const [x, z, n] of [[3.9, -4.1, 4], [4.75, -4.2, 3]]) for (let i = 0; i < n; i++) { const m = one(tyre, rubber, x, FLOOR + 0.13 + i * 0.25, z, 1, 1, 1); m.rotation.x = Math.PI / 2; }
  one(pole, glossy("#1b7ed6"), 5.7, FLOOR + 0.45, -3.9, 0.32, 0.9, 0.32); for (const y of [0.3, 0.62]) one(pole, steel, 5.7, FLOOR + y, -3.9, 0.33, 0.03, 0.33);
  // Two lamps that go round while the rollers turn.
  const lamps = [-1, 1].map((e) => { const g = new THREE.Group(); g.position.set(e * 3.2 + 0.35, 1.5, -4.7); scene.add(g); one(box, dark, 0, 0, 0, 0.3, 0.1, 0.3, g); const cap = glow("#7a4a10"); one(ball, cap, 0, 0.14, 0, 0.13, 0.17, 0.13, g); return cap; });

  const cloud = keep(sheet(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, "rgba(255,255,255,.95)"); g.addColorStop(0.45, "rgba(236,241,246,.6)"); g.addColorStop(1, "rgba(225,232,240,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }));
  const puffs = Array.from({ length: 22 }, () => { const m = new THREE.Sprite(keep(new THREE.SpriteMaterial({ map: cloud, transparent: true, opacity: 0, depthWrite: false }))); m.visible = false; scene.add(m); return { m, t: 9, wind: 0 }; }); let next = 0, owe = 0;
  const cone = keep(new THREE.ConeGeometry(1, 1, 14)), flame = new THREE.Group(); for (const [k, c, o] of [[1, "#ff7a1a", 0.8], [0.55, "#fff0b0", 0.95]]) { const f = one(cone, glow(c, { transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending }), -0.3 * k, 0, 0, 0.1 * k, 0.65 * k, 0.1 * k, flame); f.rotation.z = Math.PI / 2; } flame.position.set(-half - 0.05, 0.24, -0.36); flame.visible = false; own.add(flame);

  let ratio = Math.min(2, window.devicePixelRatio || 1), slow = 0, last = 0, w = 0, h = 0, frames = 0, gone = false, yaw = 0.3, tilt = 0.12, near = 0, blow = 0, drawn = -99;
  const lost = (e) => e.preventDefault(); canvas.addEventListener("webglcontextlost", lost);
  const resize = () => { const a = canvas.clientWidth, b = canvas.clientHeight; if (!a || !b) return false; if (a !== w || b !== h || renderer.getPixelRatio() !== ratio) { w = a; h = b; renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); } return true; };
  return {
    /** Draws one moment. `u` is the share of the highest revs, `v` the speed of the wheels in m/s, `load` how hard it pulls, `pop` whether the limiter cuts in. `paint` draws the screen on the wall.
     * @param {{ now: number; u: number; v: number; load: number; pop: boolean; paint: (g: CanvasRenderingContext2D, w: number, h: number) => void }} f */
    draw({ now, u, v, load, pop, paint }) {
      if (gone || !resize()) return; const dt = Math.min(0.1, Math.max(0, (now - last) / 1000)); last = now; frames++;
      if (frames > 12 && dt > 0) { slow = slow * 0.92 + dt * 0.08; if (slow > 0.034 && ratio > 0.7) { ratio = Math.max(0.7, ratio * 0.8); slow = 0.02; } }
      if (now - drawn > 90) { drawn = now; paint(pen, view.width, view.height); map.needsUpdate = true; }
      const spin = v / R; driven.forEach((on, k) => { fast[k] = on ? blur(spin) * ARC : 0; if (on) turn[k] = (turn[k] - seen(spin) * dt) % (Math.PI * 2); }); s.wheels.forEach((q, k) => { q.rotation.z = turn[k < 2 ? 0 : 1]; }); const back = seen(v / ROLL) * dt; for (const g of drums) g.rotation.z = (g.rotation.z + back) % (Math.PI * 2);
      canvas.dataset.turn = turn.map((x) => x.toFixed(2)).join(" "); canvas.dataset.yaw = yaw.toFixed(2); const run = Math.min(1, v / 20); blow += ((v > 1 ? 1 : 0.12) - blow) * Math.min(1, dt * 1.5); blades.rotation.z = (blades.rotation.z - blow * 14 * dt) % (Math.PI * 2);
      lamps.forEach((m, i) => m.color.set(pop ? (Math.sin(now / 40) > 0 ? "#ff2d20" : "#5a1410") : run > 0.05 ? (calm || Math.sin(now / 130 + i * 3) > 0 ? "#ffb21a" : "#7a4a10") : "#7a4a10"));
      if ((owe += dt * (3 + load * 16)) >= 1) { owe %= 1; const p = puffs[next++ % puffs.length]; p.t = 0; p.m.visible = true; p.wind = 0.4 + load * 1.7; p.m.position.set(-half - 0.08, 0.24, -0.36); } for (const p of puffs) if (p.t < 1) { p.t += dt * 1.1; p.m.position.x -= dt * p.wind * (1 - p.t * 0.6); p.m.position.y += dt * 0.25; p.m.scale.setScalar(0.14 + p.t * 0.62); p.m.material.opacity = Math.max(0, 0.5 * (1 - p.t)); if (p.t >= 1) p.m.visible = false; }
      flame.visible = pop && Math.sin(now / 27) > -0.2; flame.scale.x = 0.8 + (calm ? 0.2 : Math.random() * 0.6);
      near += ((load > 0.05 ? 1 : 0) - near) * Math.min(1, dt * 1.4); const shake = calm ? 0 : load * u * 0.006 * Math.sin(now / 17), sway = calm ? 0 : Math.sin(now / 5200) * 0.07, a = yaw + sway, tall = Math.max(0, Math.min(1, 1.55 - w / h)), away = 7 - near * 0.45 + tall * 1.3 - Math.max(0, Math.min(1, w / h - 1.9)) * 0.9;
      // Never through a wall: the room is as deep as the camera can go.
      cam.aspect = w / h; cam.fov = 34 + tall * 12; cam.position.set(Math.max(-7.1, Math.min(7.1, Math.sin(a) * Math.cos(tilt) * away)), Math.max(0.12, 0.95 + Math.sin(tilt) * away + shake), Math.max(-4.5, Math.min(7.1, Math.cos(a) * Math.cos(tilt) * away))); cam.lookAt(0.2, 1.16 + tall * 0.1 + shake, -0.2); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
      renderer.clear(); renderer.render(scene, cam);
      // The body rocks on its springs while the wheels stay between the rollers.
      wearLook(s, car.look); const rock = calm ? 0 : Math.sin(now / 21) * 0.004 * (0.25 + u) * (u > 0.02 ? 1 : 0); s.up.position.y += rock - load * 0.012; s.up.rotation.z = load * 0.022 + (pop && !calm ? Math.sin(now / 24) * 0.006 : 0); live.skin.value = skinned; live.skinned.value = skinned ? 1 : 0; eye.copy(cam.position).normalize(); renderer.render(own, cam);
    },
    /** Walks around the car, in dots of the finger. @param {number} dx @param {number} dy */
    drag(dx, dy) { yaw -= dx * 0.008; tilt = Math.max(0.02, Math.min(0.5, tilt + dy * 0.004)); if (yaw > Math.PI) yaw -= 2 * Math.PI; if (yaw < -Math.PI) yaw += 2 * Math.PI; },
    get yaw() { return yaw; }, get ratio() { return ratio; },
    dispose() { gone = true; canvas.removeEventListener("webglcontextlost", lost); drop(own); for (const x of trash) x.dispose(); map.dispose(); live.skin.value = null; live.skinned.value = 0; live.whirl.value = 0; renderer.dispose(); },
  };
}
