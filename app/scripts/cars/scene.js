// Photographs the cars for render.mjs. What a car looks like is in build.js.
import * as THREE from "three";
import { bodyOf, cars } from "./models.js";
import { bodyKits, build, crisp, eye, ghost, kit, layer, lightKits, live, neonGround, podLamps, shadow, spanOf, swell, tint } from "./build.js";
import { CELL, discAt, places, SPOT, spots } from "./cells.js";
import { classic as rims, gasTires as tires, moldOf, molds, rimIds, stockRims, tireIds } from "./rims.js";

import "./nets.js";

/** Places are always counted in a picture of 640 by 560. The car itself and its rims are photographed FINE times as sharp; what lies over them (lights, tires, kits, maps) is not, to keep the files small. */
const W = 640, H = 560, SS = 3, FINE = 1.5;
const views = { show: { turn: -0.72, tilt: 13, lens: 20 }, front: { turn: -Math.PI / 4, tilt: 30 }, rear: { turn: Math.PI / 4, tilt: 30 }, side: { turn: 0, tilt: 7 } };
const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, preserveDrawingBuffer: true, premultipliedAlpha: false });
crisp.value = 2; renderer.setSize(W * SS, H * SS, false); renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.setClearColor(0, 0);

const shoot = (scene, cam, x, left, top, k = 1) => { renderer.render(scene, cam); x.imageSmoothingQuality = "high"; x.drawImage(renderer.domElement, left, top, W * k, H * k); };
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
function trim(o, STEP) {
  const d = o.getContext("2d").getImageData(0, 0, o.width, o.height).data; let l = o.width, t = o.height, r = -1, b = -1;
  for (let y = 0, i = 3; y < o.height; y++) for (let x = 0; x < o.width; x++, i += 4) if (d[i] > 1) { if (x < l) l = x; if (x > r) r = x; if (y < t) t = y; b = y; }
  if (r < 0) return null; const down = (v) => Math.max(0, Math.floor((v - STEP) / STEP) * STEP), up = (v, end) => Math.min(end, Math.ceil((v + 1 + STEP) / STEP) * STEP); l = down(l); t = down(t);
  return { o, l, t, w: up(r, o.width) - l, h: up(b, o.height) - t };
}
/** Lays the pieces of a sheet in rows, the high ones first, on the width that wastes least. `at` says per name, for each view, [x, y, width, height, left, top] in steps: where it lies, how big it is, and where it belongs in the picture. */
function pack(names, k = 1) {
  const STEP = 8 * k;
  const list = Object.entries(names).flatMap(([name, all]) => all.flatMap((o, i) => { const p = trim(o, STEP); return p ? [{ name, i, ...p }] : []; })).sort((a, b) => b.h - a.h || b.w - a.w); let best;
  for (let wide = 768 * k; wide <= 2560 * k; wide += STEP) { let x = 0, y = 0, row = 0, far = 0; const at = list.map((p) => { if (x + p.w > wide) { x = 0; y += row + STEP; row = 0; } const spot = [x, y]; x += p.w + STEP; far = Math.max(far, x); row = Math.max(row, p.h); return spot; }), w = Math.max(768 * k, far - STEP), h = Math.max(768 * k, y + row); if (!best || w * h < best.w * best.h) best = { w, h, at }; }
  const sheet = canvas(best.w, best.h), x = sheet.getContext("2d"), at = Object.fromEntries(Object.entries(names).map(([name, all]) => [name, all.map(() => [])]));
  list.forEach((p, i) => { const [left, top] = best.at[i]; x.drawImage(p.o, p.l, p.t, p.w, p.h, left, top, p.w, p.h); at[p.name][p.i] = [left, top, p.w, p.h, p.l, p.t].map((v) => v / STEP); });
  return { url: sheet.toDataURL("image/webp", 0.88), size: [best.w / STEP, best.h / STEP], at };
}
/** Pictures of wheels seen straight on, in one row. */
const row = (list) => { const o = canvas(192 * list.length, 192), x = o.getContext("2d"); list.forEach((p, i) => x.drawImage(p, i * 192, 0)); return o.toDataURL("image/webp", 0.9); };
/** Every view shares one scale and one ground point. */
function camera(v) {
  const width = 3.3, height = (width * H) / W, t = THREE.MathUtils.degToRad(v.tilt), away = v.lens ? height / 2 / Math.tan(THREE.MathUtils.degToRad(v.lens / 2)) : 20,
    cam = v.lens ? new THREE.PerspectiveCamera(v.lens, W / H, 0.1, 50) : new THREE.OrthographicCamera(-width / 2, width / 2, height / 2, -height / 2, 0.1, 50);
  eye.set(0, Math.sin(t), Math.cos(t)); cam.position.copy(eye).multiplyScalar(away).add(new THREE.Vector3(0, 0.68, 0)); cam.lookAt(0, 0.68, 0); cam.updateMatrixWorld(); return cam;
}
/** The front wheel seen straight on, cut out as a circle. Leaves the renderer at the small size. */
function closeUp(scene, c, S = 192) {
  const near = new THREE.OrthographicCamera(-0.41, 0.41, 0.41, -0.41, 0.1, 50), o = canvas(S, S), x = o.getContext("2d"); near.position.set(c.wheels[1], c.wheelR, 20); eye.set(0, 0, 1); near.updateMatrixWorld();
  renderer.setSize(S * SS, S * SS, false); renderer.render(scene, near); x.beginPath(); x.arc(S / 2, S / 2, (S * c.wheelR) / 0.82, 0, 7); x.clip(); x.imageSmoothingQuality = "high"; x.drawImage(renderer.domElement, 0, 0, S, S); return o;
}
/** Returns { "slug-view-layer": dataURL }. Every image shares one scale and one ground point.
 *  With `only` set it returns the rims instead: one packed sheet with every design and a close-up of the car's own rim. */
window.renderCar = (slug, only) => {
  const c = cars[slug], car = build(c), sh = shadow(c), scene = new THREE.Scene().add(car, sh), out = {}, sheets = {};
  for (const [name, v] of Object.entries(views)) {
    const cam = camera(v); car.rotation.y = v.turn; sh.rotation.set(-Math.PI / 2, 0, v.turn);
    if (only) {
      const n = Object.keys(views).indexOf(name); layer.value = 2; sh.visible = false;
      rims.forEach((id, i) => { kit.value = i + 1; (sheets[id] ??= [])[n] = snap(scene, cam, 0, FINE); });
      continue;
    }
    // Three rows: the paint, the rest of the body, and what stays on the ground (wheels, floor, shadow). The body has holes where the
    // wheels show, so the browser can move it up and down over them. Two sheets: "show" for the shop, "turn" with front, rear and side.
    for (const i of [0, 1, 2]) {
      layer.value = Math.min(i, 1); sh.visible = i === 2; split(car, i < 2); renderer.render(scene, cam); split(car);
      const col = turns.indexOf(name), sheet = col < 0 ? "show" : "turn", x = (sheets[sheet] ??= canvas(W * FINE * (col < 0 ? 1 : 3), H * FINE * 3)).getContext("2d");
      x.imageSmoothingQuality = "high"; x.drawImage(renderer.domElement, Math.max(col, 0) * W * FINE, i * H * FINE, W * FINE, H * FINE);
    }
  }
  if (!only) for (const [id, o] of Object.entries(sheets)) out[`${slug}-${id}`] = o.toDataURL("image/webp", 0.9);
  if (only) {                                              // close-ups for the shop: the standard rim, then each design once
    car.rotation.y = 0; const S = 192;
    layer.value = 1; out[`${slug}-rims`] = pack({ ...sheets, standard: [closeUp(scene, c, S * FINE)] }, FINE);
    renderer.setSize(W * SS, H * SS, false);
  }
  return out;
};
/** One picture of the scene at final size. `halo` lets its colors shine over their edges. */
function snap(scene, cam, halo = 0, k = 1) {
  const o = canvas(W * k, H * k), x = o.getContext("2d"); shoot(scene, cam, x, 0, 0, k); if (!halo) return o;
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
 * For shell.js: the car photographed straight from its side, its tail, its nose and from above, in white. Next to it, half the size, how much of each point is paint.
 * With `kits`, the wheels of the shop instead of a car.
 */
window.renderFlat = (slug, kits) => {
  const c = bodyOf(slug), car = build(c), scene = new THREE.Scene().add(car), [a, b, sill, roof, wide] = spanOf(c), o = canvas(...CELL), x = o.getContext("2d", { willReadFrequently: true }), S = 4, mid = [(a + b) / 2, (sill + roof) / 2, 0], full = car.children.slice(0, 2);
  const take = (dir, up, w, h, W, H, first, tilt) => {   // w and h in metres, W and H in dots
    const cam = new THREE.OrthographicCamera(-w / 2, w / 2, h / 2, -h / 2, 0.1, 20); cam.position.set(...mid).addScaledVector(dir, 8); cam.up.set(...up); cam.lookAt(...mid); eye.set(...tilt).normalize(); layer.value = first; renderer.setSize(W * S, H * S, false); renderer.render(scene, cam);
    const p = canvas(W, H), y = p.getContext("2d", { willReadFrequently: true }); y.imageSmoothingQuality = "high"; y.drawImage(renderer.domElement, 0, 0, W, H); return y.getImageData(0, 0, W, H);
  };
  const grow = (d) => { const { width: W, height: H } = d, q = new Uint32Array(d.data.buffer); for (let i = 3; i < d.data.length; i += 4) d.data[i] = d.data[i] > 250 ? 255 : 0; for (let k = 0; k < 24; k++) { const was = q.slice(); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const n = j * W + i; if (was[n] >>> 24) continue; q[n] = (i && was[n - 1]) || (i < W - 1 && was[n + 1]) || (j && was[n - W]) || (j < H - 1 && was[n + W]) || 0; } } for (let i = 3; i < d.data.length; i += 4) d.data[i] = 255; return d; };
  live.paint.value.set(1, 1, 1); live.film.value.set(0, 0, 0, 0); live.lampOn.value = live.rimKit.value = live.tireKit.value = live.skinned.value = live.whirl.value = 0; ghost.value = 0; x.fillStyle = "#000"; x.fillRect(0, 0, ...CELL); if (slug.startsWith("nc-")) { const m = stockRims[+slug.endsWith("-gold")]; live.shape.value = m.shape; live.tone.value = m.tone; live.rimKit.value = rims.length + 1; live.tireKit.value = tireIds.indexOf("slick") + 1; }
  const wheel = car.userData.chassis[1], Z = new THREE.Vector3(0, 0, 1), disc = (X, Y, N) => { for (const m of car.children) m.visible = m === wheel; mid[0] = wheel.position.x; mid[1] = wheel.position.y; const at = wheel.position.z; wheel.position.z = 0; wheel.rotation.y = wheel.material.uniforms.outer.value < 0 ? Math.PI : 0; x.putImageData(grow(take(Z, [0, 1, 0], c.wheelR * 2, c.wheelR * 2, N, N, 9, [0.1, 0.5, 1])), X, Y); wheel.position.z = at; };
  if (kits) { o.width = 1024; o.height = 128 * Math.ceil((rimIds.length + tireIds.length) / 8); rimIds.forEach((id, i) => { wear(id); live.rimKit.value = i + 1; disc(...discAt(i), 128); }); live.rimKit.value = 0; tireIds.forEach((_, i) => { live.tireKit.value = i + 1; disc(...discAt(rimIds.length + i), 128); }); live.tireKit.value = 0; }
  else {
    for (const m of car.children) m.visible = full.includes(m); const ways = { side: [Z, [0, 1, 0], b - a, roof - sill, [0.1, 0.45, 1]], top: [new THREE.Vector3(0, 1, 0), [0, 0, -1], b - a, wide * 2, [-0.35, 1, 0.25]], tail: [new THREE.Vector3(-1, 0, 0), [0, 1, 0], wide * 2, roof - sill, [-1, 0.55, 0.2]], nose: [new THREE.Vector3(1, 0, 0), [0, 1, 0], wide * 2, roof - sill, [1, 0.5, 0.2]] };
    for (const [id, [dir, up, w, h, tilt]] of Object.entries(ways)) { const [X, Y, W, H] = places[id]; x.putImageData(grow(take(dir, up, w, h, W, H, 9, tilt)), X, Y); const d = take(dir, up, w, h, W / 2, H / 2, 1, tilt); for (let i = 0; i < d.data.length; i += 4) { const v = 255 - d.data[i + 3]; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } x.putImageData(d, places.mask[0] + X / 2, places.mask[1] + Y / 2); }
    disc(places.wheel[0], places.wheel[1], places.wheel[2]);
  }
  renderer.setSize(W * SS, H * SS, false); layer.value = 0; return o.toDataURL("image/png");
};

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
  for (const [end, at] of Object.entries(spot)) if (at) { const y = (at[0] + at[1]) / 2, high = 0.14, wide = 0.45, dir = end === "nose" ? 1 : -1; out[end] = [dir * (Math.abs(c.ends[dir > 0 ? 1 : 0]) + swell(c, dir, y, 0) + 0.008), y, wide, high].map((v) => Math.round(v * 1000) / 1000); }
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
  const c = cars[slug], z = c.half + c.flare - c.tuck, out = {};
  for (const view of ["side", "front", "rear"]) {
    const cam = camera(views[view]), turn = new THREE.Matrix4().makeRotationY(views[view].turn), at = (x, y) => { const p = new THREE.Vector3(x, y, z).applyMatrix4(turn).project(cam); return [((p.x + 1) / 2) * W, ((1 - p.y) / 2) * H]; };
    const R = c.wheelR, a = at(c.wheels[0], R), b = at(c.wheels[1], R), n = at(c.wheels[0] + R, R), d = at(c.wheels[0], 0); out[view] = [...a, ...b, n[0] - a[0], n[1] - a[1], d[0] - a[0], d[1] - a[1]].map((v) => Math.round(v * 10) / 10);
  }
  return out;
};

const wear = (id) => { const m = moldOf(id); live.shape.value = m.shape; live.tone.value = m.tone; };
/** The box around the rim of a wheel on the near side, in the dots of a picture: left, top, width, height. */
function rimBox(c, view, n) {
  const cam = camera(views[view]), turn = new THREE.Matrix4().makeRotationY(views[view].turn), h = c.tire / 2, r = c.wheelR * 0.84, z = c.half + c.flare - h - c.tuck + h - 0.01, xs = [], ys = [];
  for (let i = 0; i < 96; i++) { const t = (i / 96) * Math.PI * 2, p = new THREE.Vector3(c.wheels[n] + r * Math.cos(t), c.wheelR + r * Math.sin(t), z).applyMatrix4(turn).project(cam); xs.push(((p.x + 1) / 2) * W); ys.push(((1 - p.y) / 2) * H); }
  const l = Math.min(...xs), t = Math.min(...ys); return [l, t, Math.max(...xs) - l, Math.max(...ys) - t];
}
const spotOf = (id) => { const [view, end] = id.split("-"); return [view, end === "front" ? 1 : 0]; };
/** Where the rims from the table go on every car: per view the box of the rear wheel and of the front one. `ref` is the box in the squares of the sheets. */
window.findRims = () => ({ ref: Object.fromEntries(spots.map((id) => [id, rimBox(cars[window.slugs[0]], ...spotOf(id)).slice(2).map((v) => Math.round(v * 100) / 100)])),
  cars: Object.fromEntries(window.slugs.map((s) => [s, Object.fromEntries(Object.keys(views).map((v) => [v, [0, 1].map((n) => rimBox(cars[s], v, n).map((x) => Math.round(x * 10) / 10))]))])) });
/** One sheet for every rim of the table, and the close-ups of all rims and all tires. */
window.renderMolds = () => {
  const c = cars[window.slugs[0]], car = build(c), scene = new THREE.Scene().add(car), out = {}, chassis = car.userData.chassis.filter((m) => m.material.uniforms?.outer?.value === 1), S = SPOT * FINE;
  for (const id of Object.keys(molds)) {
    wear(id); kit.value = rimIds.indexOf(id) + 1; layer.value = 2; const o = canvas(S * spots.length, S), x = o.getContext("2d");
    spots.forEach((spot, i) => { const [view, n] = spotOf(spot), [l, t, w, h] = rimBox(c, view, n), cam = camera(views[view]); car.rotation.y = views[view].turn; for (const m of car.children) m.visible = m === chassis[n]; const p = snap(scene, cam, 0, FINE); x.drawImage(p, (l + w / 2 - SPOT / 2) * FINE, (t + h / 2 - SPOT / 2) * FINE, S, S, i * S, 0, S, S); });
    out[`rim-${id}`] = o.toDataURL("image/webp", 0.92);
  }
  for (const m of car.children) m.visible = true; car.rotation.y = 0; const over = (base, top) => { const o = canvas(192, 192), x = o.getContext("2d"); x.drawImage(base, 0, 0); x.drawImage(top, 0, 0); return o; };
  layer.value = 1; const base = closeUp(scene, c); layer.value = 2; out.rims = row(rimIds.map((id, i) => { wear(id); kit.value = i + 1; return over(base, closeUp(scene, c)); }));
  layer.value = 3; out.tires = row(tireIds.map((_, i) => { kit.value = i + 1; return closeUp(scene, c); })); renderer.setSize(W * SS, H * SS, false); layer.value = 0; return out;
};
