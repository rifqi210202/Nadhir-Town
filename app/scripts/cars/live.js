// The car you can turn in the game: the same model as the pictures, drawn by the graphics card of the player.
// This file and three.js are only loaded when somebody opens the collection.
import * as THREE from "three";
import { build, common, detail, eye, ghost, kitsOf, layer, lightKits, live, mat, podLamps, shadow, tint } from "./build.js";
import { bodyOf } from "./models.js";
import { classic, EV_STOCK, moldOf, rimIds, stockRims, tireIds } from "./rims.js";
import { kindIn } from "../nascar/body.js";
import { stockSheet } from "../nascar/livery.js";
import { f1Coat, isF1, makeF1 } from "../f1/car.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { makeWork } from "../works/models.js";

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);   // no color management, just like the pictures

/** The thin line drawn on the floor around the car. */
function ring() {
  const m = new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(0.36, 0.55, 0.72, THREE.LinearSRGBColorSpace), transparent: true, opacity: 0.55, depthWrite: false });
  const mesh = new THREE.Mesh(new THREE.RingGeometry(2.1, 2.135, 128), m); mesh.rotation.x = -Math.PI / 2; mesh.position.y = -0.004; return mesh;
}
function neon(c) {
  const [a, b] = c.ends, m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { h: { value: new THREE.Vector2((b - a) / 2 - 0.1, c.half - 0.05) }, color: { value: new THREE.Vector3() } },
    vertexShader: "varying vec2 q; void main(){ q = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: "varying vec2 q; uniform vec2 h; uniform vec3 color; void main(){ vec2 d = abs(q) - h + .3; float s = length(max(d, 0.)) + min(max(d.x, d.y), 0.) - .3, f = 1. - clamp((s + .05) / .43, 0., 1.); gl_FragColor = vec4(color, f * (1.6 - .6 * f) * .92); }" });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(b - a + 1.4, c.half * 2 + 1.4), m); mesh.rotation.x = -Math.PI / 2; mesh.position.set((a + b) / 2, 0.006, 0); return mesh;
}
/** Where the plates of an electric car hang: straight ahead of the skin, low in the nose and higher in the tail. The other cars have theirs in car-plates.json. */
function plateSpotsOf(c, skin) {
  for (const m of skin) { m.updateMatrix(); m.matrixWorld.copy(m.matrix); } const look = (side, y) => { const hit = new THREE.Raycaster(new THREE.Vector3(side * 6, y, 0), new THREE.Vector3(-side, 0, 0)).intersectObjects(skin, false)[0]; return [hit ? hit.point.x + side * 0.004 : side * c.ends[1], y, 0.45, 0.14]; };
  return { nose: look(1, c.sill + 0.21), tail: look(-1, c.sill + 0.36) };
}
/** Two boards with the picture of a number plate, for `stand.up`. */
export function boardsOf(picture, spots) {
  const boards = []; for (const [end, side] of [["nose", 1], ["tail", -1]]) if (spots[end]) {
    const [x, y, wide, high] = spots[end], map = new THREE.CanvasTexture(picture); map.anisotropy = 8;
    const face = new THREE.Mesh(new THREE.PlaneGeometry(wide, high), new THREE.MeshBasicMaterial({ map, transparent: true })), back = new THREE.Mesh(new THREE.BoxGeometry(0.03, high * 0.94, wide * 0.98), new THREE.MeshBasicMaterial({ color: 0x2b3036 }));
    face.position.set(x + side * 0.012, y, 0); face.rotation.y = (side * Math.PI) / 2; back.position.set(x - side * 0.006, y, 0); boards.push(back, face);
  }
  return boards;
}
/** A group that is only filled when the car wears it: cutting every kit took longer than the car itself, and a phone stood still meanwhile. */
const later = (fill) => { const g = new THREE.Group(); g.visible = false; g.userData.fill = fill; return g; };
const wear = (g, on) => { g.visible = on; if (on && g.userData.fill) { const fill = g.userData.fill; delete g.userData.fill; fill(g); } };
/** One car with everything that can be put on it, hidden until `wearLook`. @param {string} id */
export function makeStand(id, fine = 1) {
  if (isF1(id)) return makeF1(id, fine);
  const c = bodyOf(id), car = build(c), wheels = car.userData.chassis.slice(1), up = new THREE.Group(), all = new THREE.Group(), kits = Object.fromEntries(Object.entries(kitsOf(c)).map(([id, make]) => [id, later(make)])), pods = later((g) => podLamps(c, g)), glow = neon(c);
  for (const m of [...car.children]) if (!wheels.includes(m)) up.add(m); for (const g of Object.values(kits)) up.add(g); up.add(pods); const skin = /^(ev|ic)-/.test(id) ? up.children.filter((m) => m.isMesh && m.visible) : null; let spots; all.add(shadow(c), glow, car, up); return { all, up, ev: id.startsWith("ev-"), kits, pods, glow, wheels, /** Measured when a plate is hung. */ get spots() { return (spots ??= skin ? plateSpotsOf(c, skin) : undefined); }, ends: c.ends, wheelR: c.wheelR, deep: c.tire / 2 };
}
/** Paint and parts. The colors are shared by all cars, so with two cars this runs before each of them is drawn.
 * @param {ReturnType<typeof makeStand>} stand @param {{ paint: string; rim?: string; body?: string; lights?: string; tires?: string; lift: number; film?: string; neon?: string }} look */
export function wearLook(stand, look) {
  live.paint.value.set(...rgb(look.paint)); live.rimKit.value = rimIds.indexOf(look.rim ?? "") + 1; { const m = moldOf(look.rim); live.shape.value = m.shape; live.tone.value = m.tone; } live.tireKit.value = tireIds.indexOf(look.tires || (stand.ev ? EV_STOCK : "")) + 1; if (look.model?.startsWith("nc-")) { const m = stockRims[+look.model.endsWith("-gold")]; live.rimKit.value = classic.length + 1; live.shape.value = m.shape; live.tone.value = m.tone; live.tireKit.value = tireIds.indexOf("slick") + 1; } live.film.value.set(...(look.film ? [...rgb(look.film), 1] : [0, 0, 0, 0]));
  const lamps = look.neon ? lightKits.led : lightKits[look.lights ?? ""]; live.lampOn.value = lamps ? 1 : 0; if (lamps) tint.value.setRGB(...lamps.tint, THREE.LinearSRGBColorSpace);
  for (const [id, g] of Object.entries(stand.kits)) wear(g, id === look.body); wear(stand.pods, !!lamps?.pods); stand.up.position.y = look.lift; stand.glow.visible = !!look.neon; if (look.neon) stand.glow.material.uniforms.color.value.set(...rgb(look.neon));
}
/** The sheet of a livery as the car shader wants it. @param {HTMLCanvasElement} sheet */
export function skinOf(sheet) { const t = new THREE.CanvasTexture(sheet); t.flipY = false; t.premultiplyAlpha = true; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.anisotropy = 4; return t; }
const stock = (model) => model.startsWith("nc-") || isF1(model);
/** The livery that a stock car or a formula car always wears. @param {string} model @param {number} [size] of the sheet of a formula car */
export const stockSkin = (model, size) => skinOf(isF1(model) ? f1Coat(model, size) : stockSheet(model));
/** Gives the memory of a car back. The lettering on the tires is shared by all cars and stays. */
export function drop(group) { group.traverse((o) => { o.geometry?.dispose(); const u = o.material?.uniforms; for (const k of ["ink", "shade", "lamps", "over", "overLamps"]) u?.[k]?.value?.dispose(); for (const m of [o.material ?? []].flat()) { m.map?.dispose(); m.dispose(); } }); }

/**
 * Throws when the browser has no WebGL.
 * @param {HTMLCanvasElement} canvas
 * @param {(degrees: number) => void} [onTurn]
 * @param {{ far: number; near: number }} [reach] how far it zooms out and in; 1 is the whole car
 */
export function createViewer(canvas, onTurn, { far, near } = { far: 1, near: 1.9 }) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true }); renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.setClearColor(0, 0);
  const scene = new THREE.Scene(), table = new THREE.Group(), cam = new THREE.PerspectiveCamera(20, 1, 0.1, 60); scene.add(table); const circle = ring(); table.add(circle);
  const flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 60);
  let model = "", stand = null, boards = [], turn = 0, tilt = 9, zoom = 1, speed = 0, goal = null, dirty = true, frame = 0, last = 0, hold = false, gone = false, room = 1, lamps = null;
  detail.value = 700; layer.value = 9; ghost.value = 0; live.whirl.value = 0;

  const draw = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return false; paint(w, h, Math.min(2, window.devicePixelRatio || 1)); return true;
  };
  const paint = (w, h, ratio) => {
    if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) renderer.setSize(Math.round(w * ratio), Math.round(h * ratio), false);
    const t = THREE.MathUtils.degToRad(tilt), high = (Math.max((4.65 * h) / w, 3.9) * room) / zoom, away = high / 2 / Math.tan(THREE.MathUtils.degToRad(10)), y = Math.max(0.55, 0.26 * high);   // the wheels stand low in the picture, with sky above the roof
    eye.set(0, Math.sin(t), Math.cos(t)); cam.aspect = w / h; cam.position.copy(eye).multiplyScalar(away).add(new THREE.Vector3(0, y, 0)); cam.lookAt(0, y, 0); cam.updateProjectionMatrix();
    table.rotation.y = THREE.MathUtils.degToRad(turn) - 0.72; renderer.render(scene, cam);
  };
  const step = (now) => {
    frame = 0; if (gone) return; const dt = Math.min(50, now - last) / 1000; last = now;
    if (!hold && goal !== null) { turn += (goal - turn) * (1 - Math.exp(-dt * 8)); if (Math.abs(goal - turn) < 0.3) { turn = goal; goal = null; } dirty = true; }
    else if (!hold) { speed *= Math.exp(-dt * 4); if (Math.abs(speed) > 0.5) { turn += speed * dt; dirty = true; } else speed = 0; }
    if (dirty && draw()) { dirty = false; onTurn?.(((Math.round(turn) % 360) + 360) % 360); }
    if (speed || goal !== null || dirty) wake();
  };
  const wake = () => { if (!frame && !gone) frame = requestAnimationFrame(step); };
  const stir = () => { dirty = true; wake(); };
  const watch = new ResizeObserver(stir); watch.observe(canvas);
  const lost = (e) => { e.preventDefault(); }, back = () => stir(); canvas.addEventListener("webglcontextlost", lost); canvas.addEventListener("webglcontextrestored", back);

  /** Lamps for what is made of the materials of three.js. The cars bring their own light. */
  const light = (on) => {
    renderer.outputColorSpace = on ? THREE.SRGBColorSpace : THREE.LinearSRGBColorSpace; if (lamps) lamps.group.visible = on; scene.environment = on && lamps ? lamps.room.texture : null; if (!on || lamps) return;
    const maker = new THREE.PMREMGenerator(renderer), sun = new THREE.DirectionalLight("#fff4de", 1.75), group = new THREE.Group().add(new THREE.HemisphereLight("#eaf5ff", "#9ab487", 0.7), sun); sun.position.set(-3, 9, 4.5); lamps = { group, room: maker.fromScene(new RoomEnvironment(), 0.04) }; maker.dispose(); scene.add(group); scene.environment = lamps.room.texture; scene.environmentIntensity = 0.42;
  };
  const size = (k) => { room = k; circle.scale.setScalar(k); };
  const unplate = () => { for (const m of boards) { m.removeFromParent(); m.geometry.dispose(); m.material.map?.dispose(); m.material.dispose(); } boards = []; };

  return {
    /** Hangs a number plate on both ends, or takes them off. The places are in car-plates.json. @param {HTMLCanvasElement | null} picture @param {{ nose?: number[]; tail?: number[] }} [spots] */
    plate(picture, spots = {}) {
      unplate(); if (picture && stand) for (const m of boardsOf(picture, stand.spots ?? spots)) { stand.up.add(m); boards.push(m); }
      stir();
    },
    /** @param {{ model: string; paint: string; rim?: string; body?: string; lights?: string; tires?: string; lift: number; film?: string; neon?: string }} look */
    show(look) {
      if (look.model !== model) { if (stand) { unplate(); table.remove(stand.all); drop(stand.all); } model = look.model; live.skinned.value = 0; light(false); size(1); stand = makeStand(model); table.add(stand.all); }
      wearLook(stand, look);
      stir();
    },
    /** A vehicle of a business, see scripts/works/models.js. It wears what it wears: there is nothing to put on. @param {{ type: string; kind: string; body?: string; paint?: string; skin?: string; no?: string }} work */
    work(work) {
      const id = `work ${work.type} ${work.kind} ${work.body ?? ""} ${work.skin ?? ""} ${work.no ?? ""}`; if (id === model) return; if (stand) { unplate(); table.remove(stand.all); drop(stand.all); } model = id; const made = makeWork(work); stand = { all: made.all, up: made.all, kits: {}, pods: made.all, glow: made.all, wheels: [], ends: [0, 0], wheelR: 0, deep: 0 };
      live.rimKit.value = live.tireKit.value = live.lampOn.value = 0; live.film.value.set(0, 0, 0, 0); live.skin.value?.dispose(); live.skin.value = made.skin; live.skinned.value = made.skin ? 1 : 0; if (typeof made.paint === "function") made.paint(); else live.paint.value.set(...made.paint);
      light(made.lit); size(made.room); table.add(made.all); stir();
    },
    /** Puts on the sheet of a livery, see livery-paint.ts, or takes it off. @param {HTMLCanvasElement | null} sheet */
    dress(sheet) {
      live.skin.value?.dispose(); live.skin.value = null; if (!sheet && stock(model)) sheet = isF1(model) ? f1Coat(model) : stockSheet(model); live.skinned.value = sheet ? 1 : 0;
      if (sheet) live.skin.value = skinOf(sheet); stir();
    },
    /** Follows a finger or mouse: degrees to the side and up. */
    drag(x, y) { hold = true; goal = null; turn += x; tilt = Math.min(38, Math.max(3, tilt + y)); stir(); },
    /** Lets go, with the speed it had in degrees a second. */
    release(v = 0) { hold = false; speed = Math.max(-400, Math.min(400, v)); last = performance.now(); wake(); },
    /** A turn by button or key. It glides there, unless the player wants less motion. */
    turnBy(x, glide = false) { speed = 0; if (!glide) turn = (goal ?? turn) + x; goal = glide ? (goal ?? turn) + x : null; last = performance.now(); stir(); },
    face(x) { goal = null; turn = x; tilt = 9; speed = 0; stir(); },
    /** A picture of the car as it stands now, without the line on the floor. @param {number} w @param {number} h @returns {HTMLCanvasElement} */
    photo(w, h) {
      const c = document.createElement("canvas"); c.width = w; c.height = h; const on = circle.visible; circle.visible = false; paint(w, h, 1);
      c.getContext("2d").drawImage(canvas, 0, 0); circle.visible = on; if (!draw()) dirty = true; return c;   // copied at once, because the browser clears it after this turn
    },
    /**
     * The car from above, as it stands on a ground that is twice as wide as deep, like the garage. `yaw` is where its nose points: 0 to the right, 90 to the viewer.
     * A meter is `size / 6.4` wide, and the middle of the car stands at 62% of the height. @param {number} yaw @param {number} size @returns {HTMLCanvasElement}
     */
    above(yaw, size) {
      const c = document.createElement("canvas"); c.width = c.height = size; const half = 3.2, lean = Math.PI / 6, on = circle.visible; circle.visible = false; if (canvas.width !== size || canvas.height !== size) renderer.setSize(size, size, false);
      flat.left = -half; flat.right = half; flat.top = half * 1.24; flat.bottom = -half * 0.76; eye.set(0, Math.sin(lean), Math.cos(lean)); flat.position.copy(eye).multiplyScalar(20); flat.lookAt(0, 0, 0); flat.updateProjectionMatrix();
      table.rotation.y = -THREE.MathUtils.degToRad(yaw); renderer.render(scene, flat); c.getContext("2d").drawImage(canvas, 0, 0); circle.visible = on; dirty = true; return c;
    },
    /**
     * The wheels on the pictures of `above`: a close-up, and where the two on the near side stand. For each, as a share of the picture: the middle,
     * then one radius to the nose and one radius down. Nothing when they are seen edge-on. @returns {{ face: HTMLCanvasElement; meters: number; at: (yaw: number) => number[][] }}
     */
    wheels() {
      const S = 192, c = document.createElement("canvas"), g = c.getContext("2d"), near = new THREE.OrthographicCamera(-0.41, 0.41, 0.41, -0.41, 0.1, 50), R = stand.wheelR, on = circle.visible, x = stand.wheels[3].position.x; c.width = c.height = S;
      circle.visible = stand.up.visible = false; const was = stand.glow.visible, ry = table.rotation.y; stand.glow.visible = false; renderer.setSize(S * 2, S * 2, false); table.rotation.y = 0; near.position.set(x, R, 20); eye.set(0, 0, 1); renderer.render(scene, near);
      g.beginPath(); g.arc(S / 2, S / 2, (S * R) / 0.82, 0, 7); g.clip(); g.imageSmoothingQuality = "high"; g.drawImage(canvas, 0, 0, S, S); circle.visible = on; stand.up.visible = true; stand.glow.visible = was; table.rotation.y = ry; dirty = true;
      const spots = [stand.wheels[1], stand.wheels[3]].map((m) => [m.position.x, m.position.z + stand.deep]), lean = Math.PI / 6, half = 3.2;
      return { face: c, meters: R, at: (yaw) => {
        const t = THREE.MathUtils.degToRad(yaw), side = Math.cos(t) >= 0 ? 1 : -1; if (Math.abs(Math.cos(t)) < 0.16) return [];
        // The ground is twice as wide as deep. x runs to the right, z to the viewer, y up.
        const put = (x, y, z) => [x / (2 * half), (z * Math.sin(lean) - y * Math.cos(lean)) / (2 * half)], turn = (x, y, z) => put(x * Math.cos(t) - z * Math.sin(t), y, x * Math.sin(t) + z * Math.cos(t));
        return spots.map(([x, z]) => { const [a, b] = turn(x, R, z * side); return [a + 0.5, b + 0.62, ...turn(R, 0, 0), ...put(0, -R, 0)]; });
      } };
    },
    /** Shows or hides the line on the floor. */
    circle(on) { circle.visible = on; stir(); },
    zoom(x) { zoom = Math.min(near, Math.max(far, zoom * x)); stir(); return zoom; },
    /** The whole car again, seen from the front corner. */
    home() { zoom = 1; goal = null; turn = 0; tilt = 9; speed = 0; stir(); },
    dispose() { gone = true; cancelAnimationFrame(frame); watch.disconnect(); canvas.removeEventListener("webglcontextlost", lost); canvas.removeEventListener("webglcontextrestored", back); unplate(); drop(table); live.skin.value?.dispose(); live.skin.value = null; live.skinned.value = 0; lamps?.room.dispose(); renderer.dispose(); },
  };
}

// The pictures of the electric cars on the page are not files: they are taken here, one at a time, from the same corners as those of scripts/cars/scene.js.
const corners = { show: { turn: -0.72, tilt: 13, lens: 20 }, front: { turn: -Math.PI / 4, tilt: 30 }, rear: { turn: Math.PI / 4, tilt: 30 }, side: { turn: 0, tilt: 7 } }, stands = new Map(); let studio = null;
/** A picture of 640 by 560. Throws without WebGL. The paint is shared with a car that is on the stage now, so everything goes back afterwards.
 * @param {Parameters<typeof wearLook>[1] & { model: string }} look @param {keyof typeof corners} view @param {HTMLCanvasElement | null} [plate] @returns {Promise<HTMLCanvasElement>} */
export async function shootCar(look, view, plate = null) {
  if (!studio || studio.getContext().isContextLost()) { studio?.dispose(); stands.clear(); studio = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); studio.outputColorSpace = THREE.LinearSRGBColorSpace; studio.setClearColor(0, 0); studio.setPixelRatio(1); studio.setSize(1440, 1260, false); }
  const shared = [...Object.values(live), tint, eye, detail, layer, ghost], values = (u) => (u === eye ? eye : u.value), was = shared.map((u) => { const v = values(u); return v?.isTexture ? v : (v?.clone?.() ?? v); });
  try {
    detail.value = 700; layer.value = 9; ghost.value = 0; live.whirl.value = 0; const skin = stock(look.model) ? stockSkin(look.model) : null; live.skinned.value = skin ? 1 : 0; live.skin.value = skin;
    const shape = look.model.startsWith("nc-") ? `nc-${kindIn(look.model)}` : look.model; let stand = stands.get(shape); if (!stand) { stand = makeStand(look.model); stands.set(shape, stand); if (stands.size > 6) { const [old, s] = stands.entries().next().value; stands.delete(old); drop(s.all); } }
    wearLook(stand, look); const boards = plate ? boardsOf(plate, stand.spots ?? {}) : []; for (const m of boards) stand.up.add(m);
    const v = corners[view], scene = new THREE.Scene().add(stand.all), wide = isF1(look.model) ? 3.62 : 3.3, high = (wide * 560) / 640, t = THREE.MathUtils.degToRad(v.tilt), away = v.lens ? high / 2 / Math.tan(THREE.MathUtils.degToRad(v.lens / 2)) : 20, cam = v.lens ? new THREE.PerspectiveCamera(v.lens, 640 / 560, 0.1, 50) : new THREE.OrthographicCamera(-wide / 2, wide / 2, high / 2, -high / 2, 0.1, 50);
    eye.set(0, Math.sin(t), Math.cos(t)); cam.position.copy(eye).multiplyScalar(away).add(new THREE.Vector3(0, 0.68, 0)); cam.lookAt(0, 0.68, 0); stand.all.rotation.y = v.turn; studio.render(scene, cam); scene.remove(stand.all); skin?.dispose();
    const c = document.createElement("canvas"), g = c.getContext("2d"); c.width = 960; c.height = 840; g.imageSmoothingQuality = "high"; g.drawImage(studio.domElement, 0, 0, 960, 840);
    for (const m of boards) { m.removeFromParent(); m.geometry.dispose(); m.material.map?.dispose(); m.material.dispose(); } return c;
  } finally { shared.forEach((u, i) => { const v = values(u); if (v?.copy && was[i] && !v.isTexture) v.copy(was[i]); else u.value = was[i]; }); }
}
