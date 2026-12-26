// Photographs the cars for render.mjs. What a car looks like is in build.js.
import * as THREE from "three";
import { cars } from "./models.js";
import { bodyKits, build, eye, ghost, kit, layer, lightKits, neonGround, podLamps, shadow, tint } from "./build.js";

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
/** Wheels only fill the middle band of a picture, so two designs share one sheet: 2 wide, 4 high, each cell half as high as a full picture. */
const BAND = { y: 250, h: 280 }, band = (i, n, picture, sheets, kind) => { const name = `${kind}-${Math.floor(i / 2) + 1}`, x = (sheets[name] ??= canvas(W * 2, BAND.h * 4)).getContext("2d"); x.drawImage(picture, 0, BAND.y, W, BAND.h, (n % 2) * W, ((i % 2) * 2 + (n > 1 ? 1 : 0)) * BAND.h, W, BAND.h); };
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
 *  With `only` set it returns the rims instead: one sheet per two designs (show, front / rear, side, then the next one) and a close-up of the car's own rim. */
window.renderCar = (slug, only) => {
  const c = cars[slug], car = build(c), sh = shadow(c), scene = new THREE.Scene().add(car, sh), out = {}, sheets = {};
  for (const [name, v] of Object.entries(views)) {
    const cam = camera(v); car.rotation.y = v.turn; sh.rotation.set(-Math.PI / 2, 0, v.turn);
    if (only) {
      const n = Object.keys(views).indexOf(name); layer.value = 2; sh.visible = false;
      rims.forEach((_, i) => { kit.value = i + 1; band(i, n, snap(scene, cam), sheets, "rims"); });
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
  for (const [id, o] of Object.entries(sheets)) out[`${slug}-${id}`] = o.toDataURL("image/webp", only ? 0.88 : 0.9);
  if (only) {                                              // close-ups for the shop: the standard rim, then each design once
    car.rotation.y = 0; const S = 192, close = () => closeUp(scene, c);
    layer.value = 1; const base = close(); out[`${slug}-rim-standard`] = base.toDataURL("image/webp", 0.9);
    if (slug === window.slugs[0]) { layer.value = 2; rims.forEach((id, i) => { kit.value = i + 1; const o = canvas(S, S), x = o.getContext("2d"); x.drawImage(base, 0, 0); x.drawImage(close(), 0, 0); out[`rim-${id}`] = o.toDataURL("image/webp", 0.9); }); }
    renderer.setSize(W * SS, H * SS, false);
  }
  return out;
};
/** One picture of the scene at final size. `halo` lets its colors shine over their edges. */
function snap(scene, cam, halo = 0) {
  const o = canvas(W, H), x = o.getContext("2d"); shoot(scene, cam, x, 0, 0); if (!halo) return o;
  const g = canvas(W, H), y = g.getContext("2d"); y.filter = `blur(${halo}px)`; y.drawImage(o, 0, 0); y.drawImage(o, 0, 0); y.filter = `blur(${halo / 3}px)`; y.globalAlpha = 0.7; y.drawImage(o, 0, 0); y.globalAlpha = 1; y.filter = "none"; y.drawImage(o, 0, 0); return g;
}
/** Everything in the shop besides rims. Lights, the glow of the neon sets and window glass: one sheet of two by two. Tires share sheets like the rims. Body kits: four wide, paint on the left half and the rest on the right. */
window.renderParts = (slug, kinds = ["body", "lights", "tires", "glass"]) => {
  const c = cars[slug], car = build(c), kits = bodyKits(c), pods = podLamps(c), ground = neonGround(c), scene = new THREE.Scene().add(car, ground), out = {}, sheets = {}, hidden = [...Object.values(kits), pods];
  hidden.forEach((g) => { g.visible = false; car.add(g); }); ground.visible = false;
  const put = (name, wide, at, picture) => (sheets[name] ??= canvas(W * wide, H * 2)).getContext("2d").drawImage(picture, at[0] * W, at[1] * H);
  Object.values(views).forEach((v, n) => {
    const cam = camera(v), at = [n % 2, n > 1 ? 1 : 0]; car.rotation.y = v.turn; ground.rotation.set(-Math.PI / 2, 0, v.turn);
    if (kinds.includes("body")) { ghost.value = 1; for (const [id, g] of Object.entries(kits)) { g.visible = true; for (const i of [0, 1]) { layer.value = i; put(`body-${id}`, 4, [at[0] + i * 2, at[1]], snap(scene, cam)); } g.visible = false; } ghost.value = 0; }
    if (kinds.includes("tires")) { layer.value = 3; tires.forEach((id, i) => { kit.value = i + 1; band(i, n, snap(scene, cam, id === "lightring" ? 9 : 0), sheets, "tires"); }); }
    if (kinds.includes("lights")) { layer.value = 4; for (const [id, l] of Object.entries(lightKits)) { tint.value.setRGB(...l.tint); pods.visible = !!l.pods; ghost.value = 1; put(`lights-${id}`, 2, at, snap(scene, cam, 16)); ghost.value = 0; if (l.pods) put(`lights-${id}`, 2, at, snap(scene, cam));
    } pods.visible = false; car.visible = false; ground.visible = true; put("glow", 2, at, snap(scene, cam)); ground.visible = false; car.visible = true; }
    if (kinds.includes("glass")) { layer.value = 6; put("glass", 2, at, snap(scene, cam)); }
  });
  for (const [id, o] of Object.entries(sheets)) out[`${slug}-${id}`] = o.toDataURL("image/webp", 0.88);
  if (slug === window.slugs[0] && kinds.includes("tires")) { car.rotation.y = 0; layer.value = 3; tires.forEach((id, i) => { kit.value = i + 1; out[`tires-${id}`] = closeUp(scene, c).toDataURL("image/webp", 0.9); }); renderer.setSize(W * SS, H * SS, false); }
  return out;
};
window.slugs = Object.keys(cars);
