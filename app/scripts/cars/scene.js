// Photographs the cars for render.mjs. What a car looks like is in build.js.
import * as THREE from "three";
import { cars } from "./models.js";
import { bodyKits, build, eye, ghost, kit, layer, lightKits, neonGround, podLamps, shadow, spanOf, tint } from "./build.js";

import "./nets.js";

const W = 640, H = 560, SS = 3;
const views = { show: { turn: -0.72, tilt: 13, lens: 20 }, front: { turn: -Math.PI / 4, tilt: 30 }, rear: { turn: Math.PI / 4, tilt: 30 }, side: { turn: 0, tilt: 7 } };
const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, preserveDrawingBuffer: true, premultipliedAlpha: false });
renderer.setSize(W * SS, H * SS, false); renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.setClearColor(0, 0);

const shoot = (scene, cam, x, left, top) => { renderer.render(scene, cam); x.imageSmoothingQuality = "high"; x.drawImage(renderer.domElement, left, top, W, H); };
const turns = ["front", "rear", "side"];
const canvas = (w, h) => { const o = document.createElement("canvas"); o.width = w; o.height = h; return o; };
/** split(car, true) turns the wheels and the floor into holes, split(car, false) hides everything but them, split(car) puts the car back. */
const hole = new THREE.ShaderMaterial({ side: THREE.DoubleSide, blending: THREE.NoBlending, vertexShader: "void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: "void main(){ gl_FragColor = vec4(0.); }" });
function split(car, body) {
  const low = car.userData.chassis;
  for (const m of car.children) if (!low.includes(m)) m.visible = body !== false;
  for (const m of low) { m.userData.own ??= m.material; m.material = body ? hole : m.userData.own; }
}
/**
 * Shop parts leave most of a picture empty. So the empty rim around each one is cut off, and parts of one kind share a sheet. This keeps the
 * number of files low: the page on claude.ai holds 512. Which sheets there are, and which parts lie on them:
 */
const shelves = { "body-a": ["lip", "scoop", "race"], "body-b": ["wide", "rack", "gt"], lights: ["led", "glow", "glass", "retro", "xenon", "rally"], tires: ["whitewall", "redstripe", "letters", "mud", "slick", "lightring"] };
const shelfOf = (kind, id) => Object.keys(shelves).find((s) => s.startsWith(kind) && shelves[s].includes(id));
/** All places are in steps of 8 pixels, the size of the blocks in a webp. */
const STEP = 8;
/** Cuts a picture down to what is on it, with a little air. Null when there is nothing. */
function trim(o) {
  const d = o.getContext("2d").getImageData(0, 0, o.width, o.height).data; let l = o.width, t = o.height, r = -1, b = -1;
  for (let y = 0, i = 3; y < o.height; y++) for (let x = 0; x < o.width; x++, i += 4) if (d[i] > 1) { if (x < l) l = x; if (x > r) r = x; if (y < t) t = y; b = y; }
  if (r < 0) return null; const down = (v) => Math.max(0, Math.floor((v - STEP) / STEP) * STEP), up = (v, end) => Math.min(end, Math.ceil((v + 1 + STEP) / STEP) * STEP); l = down(l); t = down(t);
  return { o, l, t, w: up(r, o.width) - l, h: up(b, o.height) - t };
}
/** Lays the pieces of a sheet in rows, the high ones first, on the width that wastes least. `at` says per name, for each view, [x, y, width, height, left, top] in steps: where it lies, how big it is, and where it belongs in the picture. */
function pack(names) {
  const list = Object.entries(names).flatMap(([name, all]) => all.flatMap((o, i) => { const p = trim(o); return p ? [{ name, i, ...p }] : []; })).sort((a, b) => b.h - a.h || b.w - a.w); let best;
  for (let wide = 768; wide <= 2560; wide += STEP) { let x = 0, y = 0, row = 0, far = 0; const at = list.map((p) => { if (x + p.w > wide) { x = 0; y += row + STEP; row = 0; } const spot = [x, y]; x += p.w + STEP; far = Math.max(far, x); row = Math.max(row, p.h); return spot; }), w = Math.max(768, far - STEP), h = Math.max(768, y + row); if (!best || w * h < best.w * best.h) best = { w, h, at }; }
  const sheet = canvas(best.w, best.h), x = sheet.getContext("2d"), at = Object.fromEntries(Object.entries(names).map(([name, all]) => [name, all.map(() => [])]));
  list.forEach((p, i) => { const [left, top] = best.at[i]; x.drawImage(p.o, p.l, p.t, p.w, p.h, left, top, p.w, p.h); at[p.name][p.i] = [left, top, p.w, p.h, p.l, p.t].map((v) => v / STEP); });
  return { url: sheet.toDataURL("image/webp", 0.88), size: [best.w / STEP, best.h / STEP], at };
}
/** Pictures of wheels seen straight on, in one row. */
const row = (list) => { const o = canvas(192 * list.length, 192), x = o.getContext("2d"); list.forEach((p, i) => x.drawImage(p, i * 192, 0)); return o.toDataURL("image/webp", 0.9); };
/** The rim designs in the shop, in the order of `kit` in the shader. */
const rims = ["star", "mesh", "turbine", "dish", "split", "wire"], tires = ["whitewall", "redstripe", "letters", "mud", "slick", "lightring"];
/** Every view shares one scale and one ground point. */
function camera(v) {
  const width = 3.3, height = (width * H) / W, t = THREE.MathUtils.degToRad(v.tilt), away = v.lens ? height / 2 / Math.tan(THREE.MathUtils.degToRad(v.lens / 2)) : 20,
    cam = v.lens ? new THREE.PerspectiveCamera(v.lens, W / H, 0.1, 50) : new THREE.OrthographicCamera(-width / 2, width / 2, height / 2, -height / 2, 0.1, 50);
  eye.set(0, Math.sin(t), Math.cos(t)); cam.position.copy(eye).multiplyScalar(away).add(new THREE.Vector3(0, 0.68, 0)); cam.lookAt(0, 0.68, 0); cam.updateMatrixWorld(); return cam;
}
/** The front wheel seen straight on, cut out as a circle. Leaves the renderer at the small size. */
function closeUp(scene, c) {
  const S = 192, near = new THREE.OrthographicCamera(-0.37, 0.37, 0.37, -0.37, 0.1, 50), o = canvas(S, S), x = o.getContext("2d"); near.position.set(c.wheels[1], c.wheelR, 20); eye.set(0, 0, 1); near.updateMatrixWorld();
  renderer.setSize(S * SS, S * SS, false); renderer.render(scene, near); x.beginPath(); x.arc(S / 2, S / 2, (S * c.wheelR) / 0.74, 0, 7); x.clip(); x.imageSmoothingQuality = "high"; x.drawImage(renderer.domElement, 0, 0, S, S); return o;
}
/** Returns { "slug-view-layer": dataURL }. Every image shares one scale and one ground point.
 *  With `only` set it returns the rims instead: one packed sheet with every design and a close-up of the car's own rim. */
window.renderCar = (slug, only) => {
  const c = cars[slug], car = build(c), sh = shadow(c), scene = new THREE.Scene().add(car, sh), out = {}, sheets = {};
  for (const [name, v] of Object.entries(views)) {
    const cam = camera(v); car.rotation.y = v.turn; sh.rotation.set(-Math.PI / 2, 0, v.turn);
    if (only) {
      const n = Object.keys(views).indexOf(name); layer.value = 2; sh.visible = false;
      rims.forEach((id, i) => { kit.value = i + 1; (sheets[id] ??= [])[n] = snap(scene, cam); });
      continue;
    }
    // Three rows: the paint, the rest of the body, and what stays on the ground (wheels, floor, shadow). The body has holes where the
    // wheels show, so the browser can move it up and down over them. Two sheets: "show" for the shop, "turn" with front, rear and side.
    for (const i of [0, 1, 2]) {
      layer.value = Math.min(i, 1); sh.visible = i === 2; split(car, i < 2); renderer.render(scene, cam); split(car);
      const col = turns.indexOf(name), sheet = col < 0 ? "show" : "turn", x = (sheets[sheet] ??= canvas(W * (col < 0 ? 1 : 3), H * 3)).getContext("2d");
      x.imageSmoothingQuality = "high"; x.drawImage(renderer.domElement, Math.max(col, 0) * W, i * H, W, H);
    }
  }
  if (!only) for (const [id, o] of Object.entries(sheets)) out[`${slug}-${id}`] = o.toDataURL("image/webp", 0.9);
  if (only) {                                              // close-ups for the shop: the standard rim, then each design once
    car.rotation.y = 0; const S = 192, close = () => closeUp(scene, c);
    layer.value = 1; const base = close(); out[`${slug}-rims`] = pack({ ...sheets, standard: [base] });
    if (slug === window.slugs[0]) { layer.value = 2; out.rims = row(rims.map((_, i) => { kit.value = i + 1; const o = canvas(S, S), x = o.getContext("2d"); x.drawImage(base, 0, 0); x.drawImage(close(), 0, 0); return o; })); }
    renderer.setSize(W * SS, H * SS, false);
  }
  return out;
};
/** One picture of the scene at final size. `halo` lets its colors shine over their edges. */
function snap(scene, cam, halo = 0) {
  const o = canvas(W, H), x = o.getContext("2d"); shoot(scene, cam, x, 0, 0); if (!halo) return o;
  const g = canvas(W, H), y = g.getContext("2d"); y.filter = `blur(${halo}px)`; y.drawImage(o, 0, 0); y.drawImage(o, 0, 0); y.filter = `blur(${halo / 3}px)`; y.globalAlpha = 0.7; y.drawImage(o, 0, 0); y.globalAlpha = 1; y.filter = "none"; y.drawImage(o, 0, 0); return g;
}
/** Everything in the shop besides rims. Lights, the glow of the neon sets and window glass are of one kind. Body kits have two layers, the paint and the rest. */
window.renderParts = (slug, kinds = ["body", "lights", "tires"]) => {
  const c = cars[slug], car = build(c), kits = bodyKits(c), pods = podLamps(c), ground = neonGround(c), scene = new THREE.Scene().add(car, ground), out = {}, sheets = {}, hidden = [...Object.values(kits), pods];
  hidden.forEach((g) => { g.visible = false; car.add(g); }); ground.visible = false;
  const put = (sheet, name, n, picture) => { const all = ((sheets[sheet] ??= {})[name] ??= []); if (all[n]) all[n].getContext("2d").drawImage(picture, 0, 0); else all[n] = picture; };
  Object.values(views).forEach((v, n) => {
    const cam = camera(v); car.rotation.y = v.turn; ground.rotation.set(-Math.PI / 2, 0, v.turn);
    if (kinds.includes("body")) { ghost.value = 1; for (const [id, g] of Object.entries(kits)) { g.visible = true; for (const i of [0, 1]) { layer.value = i; put(shelfOf("body", id), i ? id : `${id}-paint`, n, snap(scene, cam)); } g.visible = false; } ghost.value = 0; }
    if (kinds.includes("tires")) { layer.value = 3; tires.forEach((id, i) => { kit.value = i + 1; put(shelfOf("tires", id), id, n, snap(scene, cam, id === "lightring" ? 9 : 0)); }); }
    if (kinds.includes("lights")) { layer.value = 4; for (const [id, l] of Object.entries(lightKits)) { tint.value.setRGB(...l.tint); pods.visible = !!l.pods; ghost.value = 1; put(shelfOf("lights", id), id, n, snap(scene, cam, 16)); ghost.value = 0; if (l.pods) put(shelfOf("lights", id), id, n, snap(scene, cam)); }
      pods.visible = false; car.visible = false; ground.visible = true; put("lights", "glow", n, snap(scene, cam)); ground.visible = false; car.visible = true; layer.value = 6; put("lights", "glass", n, snap(scene, cam)); }
  });
  for (const [id, names] of Object.entries(sheets)) out[`${slug}-${id}`] = pack(names);
  if (slug === window.slugs[0] && kinds.includes("tires")) { car.rotation.y = 0; layer.value = 3; out.tires = row(tires.map((_, i) => { kit.value = i + 1; return closeUp(scene, c); })); renderer.setSize(W * SS, H * SS, false); }
  return out;
};
/**
 * For liveries: which point of the body lies under every pixel, in the four views side by side, and the size of the car. Without smoothing, because
 * the colors are numbers. Two pixels more all around, for the soft edge of the paint. Quality 1 keeps every number, a check makes sure of it.
 */
window.renderSkin = async (slug) => {
  const c = cars[slug], car = build(c), scene = new THREE.Scene().add(car), o = canvas(W * 2, H * 2), x = o.getContext("2d", { willReadFrequently: true });
  layer.value = 7; renderer.setSize(W, H, false);
  Object.values(views).forEach((v, n) => {
    const cam = camera(v); car.rotation.y = v.turn; split(car, true); renderer.render(scene, cam); split(car); const one = canvas(W, H), y = one.getContext("2d", { willReadFrequently: true }); y.drawImage(renderer.domElement, 0, 0); const d = y.getImageData(0, 0, W, H), q = new Uint32Array(d.data.buffer);
    for (let k = 0; k < 2; k++) { const was = q.slice(); for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) { const at = j * W + i; if (!was[at]) q[at] = was[at - 1] || was[at + 1] || was[at - W] || was[at + W] || was[at - W - 1] || was[at - W + 1] || was[at + W - 1] || was[at + W + 1]; } }
    x.putImageData(d, (n % 2) * W, n >> 1 ? H : 0);
  });
  renderer.setSize(W * SS, H * SS, false); layer.value = 0;
  const url = o.toDataURL("image/webp", 1), back = new Image(); back.src = url; await back.decode(); const again = canvas(o.width, o.height).getContext("2d", { willReadFrequently: true }); again.drawImage(back, 0, 0);
  const a = x.getImageData(0, 0, o.width, o.height).data, b = again.getImageData(0, 0, o.width, o.height).data; if (a.some((v, i) => v !== b[i])) throw new Error(`${slug}: the map changed while it was packed`);
  return { url, span: spanOf(c).map((v) => Math.round(v * 1000) / 1000) };
};
window.slugs = Object.keys(cars);

/**
 * Where the number plates are: on the car itself, in metres, and in the pictures. Every car has an empty plate drawn on its panels, which is found by its color.
 * Both ends of a body are flat, so a plate is a flat board just in front of it. For a picture it is a slanted box: the corner at the upper left, and the way to the corners at the right and at the bottom.
 */
/** Cars with panels of their own but no plate drawn on one end, and how high one hangs there. Without such panels the shader draws it, see bodyFragment in build.js. */
const bare = { "toyota-veloz-2022": { nose: 0.5 }, "suzuki-jimny-2018": { tail: 0.3 }, "mazda-rx7-1993": { nose: 0.3 }, "ferrari-f40-1987": { nose: 0.3 }, "ferrari-250-gto-1962": { nose: 0.3 }, "ferrari-laferrari-2013": { nose: 0.3 } };
window.findPlates = (slug) => {
  const c = cars[slug], ink = build(c).children[0].material.uniforms.ink?.value?.image, S = ink ? ink.height / 1.4 : 0, x = ink?.getContext("2d"), out = {};
  const run = (u) => {   // from the ground up, the first piece of that color as high as a plate
    const d = x.getImageData(Math.round(u * S), 0, 1, ink.height).data; let from = -1;
    for (let i = ink.height - 1; i >= 0; i--) { const on = Math.abs(d[i * 4] - 241) + Math.abs(d[i * 4 + 1] - 240) + Math.abs(d[i * 4 + 2] - 232) < 6; if (on && from < 0) from = i; if (!on && from >= 0) { const high = (from - i) / S; if (high > 0.08 && high < 0.14) return [1.4 - from / S, 1.4 - i / S]; from = -1; } }
    return null;
  };
  const L = ink ? ink.width / S : 0, own = c.panels ? bare[slug] ?? {} : { nose: c.sill + 0.15, tail: c.sill + 0.32 }, spot = { nose: ink && run(0.03), tail: ink && run(L - 0.03) }; for (const [end, y] of Object.entries(own)) spot[end] = [y - 0.0475, y + 0.0475];
  for (const [end, at] of Object.entries(spot)) if (at) { const y = (at[0] + at[1]) / 2, high = 0.14, wide = 0.45, dir = end === "nose" ? 1 : -1; out[end] = [dir * (Math.abs(c.ends[dir > 0 ? 1 : 0]) + 0.014), y, wide, high].map((v) => Math.round(v * 1000) / 1000); }
  for (const [view, end] of [["show", "nose"], ["front", "nose"], ["rear", "tail"]]) if (out[end]) {
    const cam = camera(views[view]), [px, y, wide, high] = out[end], side = end === "nose" ? 1 : -1, turn = new THREE.Matrix4().makeRotationY(views[view].turn);
    // Seen from in front of the plate, its left end is at +z on the nose and at -z on the tail.
    const at = (l, t) => { const p = new THREE.Vector3(px, y + t * high / 2, side * l * wide / 2).applyMatrix4(turn).project(cam); return [((p.x + 1) / 2) * W, ((1 - p.y) / 2) * H]; };
    const a = at(1, 1), b = at(-1, 1), d = at(1, -1); out[view] = [...a, b[0] - a[0], b[1] - a[1], d[0] - a[0], d[1] - a[1]].map((v) => Math.round(v * 10) / 10);
  }
  return out;
};

/** The wheels on the near side of the pictures that drive: the middle of the rear one and of the front one, then one radius to the nose and one radius down, all in dots. */
window.findWheels = (slug) => {
  const c = cars[slug], z = c.half + c.flare - 0.065, out = {};
  for (const view of ["side", "front", "rear"]) {
    const cam = camera(views[view]), turn = new THREE.Matrix4().makeRotationY(views[view].turn), at = (x, y) => { const p = new THREE.Vector3(x, y, z).applyMatrix4(turn).project(cam); return [((p.x + 1) / 2) * W, ((1 - p.y) / 2) * H]; };
    const R = c.wheelR, a = at(c.wheels[0], R), b = at(c.wheels[1], R), n = at(c.wheels[0] + R, R), d = at(c.wheels[0], 0); out[view] = [...a, ...b, n[0] - a[0], n[1] - a[1], d[0] - a[0], d[1] - a[1]].map((v) => Math.round(v * 10) / 10);
  }
  return out;
};
