// Builds the town and photographs it from the angle of the map: one tile is 64 by 32 pixels and a height of one is 39 pixels.
import * as THREE from "three";
import { Bag, random } from "./kit.js";
import * as T from "./things.js";
import { blocks, blockOf, cell, CUT, evBlocks, arenaBlocks, driverBlocks, f1ArenaBlocks, myF1Block, teamBlocks, gasBlocks, gasExtras, sportBlocks, sportExtras, BLOCK, PICTURE, PITCH } from "./plan.js";
import { businesses, places, site, suburb, vacant } from "./town.js";
import { dealerPlot } from "./district.js";
import { circuitSite, myPlot, teamPlot } from "./formula.js";
import { sportPlot, sportSquare } from "./sport.js";
import { petrolPlot, station, tyreMarket } from "./petrol.js";
import { arenaSite, driverPlot } from "./racing.js";

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.NoToneMapping;
const material = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
// The angle: 30 degrees down, turned by 45. The heights of the map are 39 for one tile of 45.25 along the ground, which is this angle to within half a percent.
const scale = Math.SQRT2 * 32, down = Math.asin(0.5), far = 400;
const screen = (x, y) => [(x - y) * 32, (x + y) * 16];
function lights(scene, mx, my, reach) {
  scene.add(new THREE.HemisphereLight("#e6f1ff", "#c4b492", 2.0)); const sun = new THREE.DirectionalLight("#fff0d2", 2.2); sun.position.set(mx + 36, 62, my + 21); sun.target.position.set(mx, 0, my); sun.castShadow = true; const c = sun.shadow.camera; c.left = c.bottom = -reach; c.right = c.top = reach; c.near = 1; c.far = 300; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.025; sun.shadow.radius = 2.2; scene.add(sun, sun.target);
}
/** Photographs a rectangle of the map, in its own pixels, `k` times as sharp. */
function shoot(scene, rect, k) {
  const cx = rect.x + rect.w / 2, cy = rect.y + rect.h / 2, x = (cx / 32 + cy / 16) / 2, y = (cy / 16 - cx / 32) / 2, cam = new THREE.OrthographicCamera(-rect.w / 2 / scale, rect.w / 2 / scale, rect.h / 2 / scale, -rect.h / 2 / scale, 1, far * 2);
  const flat = Math.cos(down) * far * Math.SQRT1_2; cam.position.set(x + flat, Math.sin(down) * far, y + flat); cam.lookAt(x, 0, y); cam.updateMatrixWorld();
  renderer.setPixelRatio(1); renderer.setSize(rect.w * k, rect.h * k, false); renderer.render(scene, cam); return renderer.domElement;
}
const picture = (canvas, w, h, quality) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(canvas, 0, 0, w, h); return c.toDataURL("image/webp", quality); };

/** Every block of the plane: those with a place, and houses on all that the picture still shows. */
const grid = () => { const known = new Map([...blocks, ...evBlocks, ...arenaBlocks, ...driverBlocks, ...f1ArenaBlocks, myF1Block, ...teamBlocks, ...gasBlocks, ...gasExtras, ...sportBlocks, ...sportExtras].map((b) => [`${b.row},${b.side}`, b])), list = []; for (let row = -5; row <= 40; row++) for (let side = -11; side <= 11; side++) if ((row + side) % 2 === 0) { const c = known.get(`${row},${side}`) ?? cell(row, side), [u, v] = screen(c.x, c.y); if (u > PICTURE.x - 330 && u < PICTURE.x + PICTURE.w + 330 && v > PICTURE.y - 260 && v < PICTURE.y + PICTURE.h + 330) list.push({ ...c, known: known.has(`${row},${side}`) }); } return list; };
const WALK = "#d5dadf", KERB = "#b9c1c9", H = 0.09;
function block(scene, c, brands) {
  const b = new Bag(), i = Math.abs(c.row * 31 + c.side * 17), r = random(i * 977 + 5), half = BLOCK / 2, gap = PITCH / 2; b.ox = c.x; b.oy = c.y;
  // The street around the block, up to the middle of the road.
  b.flat(-gap, -gap, PITCH, PITCH, "#59636f"); const dash = (x, y, w, d) => b.flat(x, y, w, d, "#ffe08a", 0.004);
  for (let u = -2.1; u < 2.1; u += 0.84) { dash(u, gap - 0.03, 0.46, 0.06); dash(gap - 0.03, u, 0.06, 0.46); dash(u, -gap - 0.03, 0.46, 0.06); dash(-gap - 0.03, u, 0.06, 0.46); }
  for (const s of [-1, 1]) for (let k = 0; k < 5; k++) { const u = gap - 0.62 + k * 0.3 - 0.07; for (const e of [-1, 1]) { b.flat(s * (half - 0.38) - 0.2, e * u - 0.07, 0.4, 0.15, "#f4f7fa", 0.005); b.flat(e * u - 0.07, s * (half - 0.38) - 0.2, 0.15, 0.4, "#f4f7fa", 0.005); } }
  b.box(-half, -half, 0, BLOCK, BLOCK, H, KERB, 0.03); T.pavers(b, -half + 0.07, -half + 0.07, BLOCK - 0.14, BLOCK - 0.14, WALK, H + 0.002, 0.42);
  b.at(0, 0, (b) => { const brand = brands.get(c.key); if (c.id?.startsWith("lot")) vacant(b, r); else if (c.id) places[c.id](b, r); else if (brand?.wall) driverPlot(b, brand, r); else if (brand?.mine) myPlot(b, r); else if (brand?.helmet) teamPlot(b, brand, r); else if (brand?.square) sportSquare(b, r); else if (brand?.sport) sportPlot(b, brand.id, brand.color, brand.i, r, brand); else if (brand?.extra) [station, tyreMarket][brand.i](b, r); else if (brand?.gas) petrolPlot(b, brand.id, brand.color, brand.i, r); else if (brand) dealerPlot(b, brand.id, brand.color, brand.i, r); else suburb[c.kind](b, r); }, 0, 1, H);
  // A business that is built on a lot is a picture on top of this one, so nothing may stand on the pavement there that it would cut off.
  if (!c.id?.startsWith("lot")) b.at(0, 0, (b) => { T.lamp(b, half - 0.14, half - 1.7, 0.3, 0); T.lamp(b, -half + 1.7, half - 0.14, 0, 0.3); T.signal(b, half - 0.13, -half + 0.13, 0); if (r() < 0.5) T.person(b, half - 0.16, -1.6 + r() * 2, i); if (r() < 0.5) T.person(b, -1 + r() * 2, half - 0.16, i + 3); if (r() < 0.35) T.person(b, -1 + r() * 2, half - 0.18, i + 5); }, 0, 1, H);
  // Traffic keeps left, as in Indonesia.
  const lane = 0.4, kind = () => { const q = r(); return q < 0.1 ? "bus" : q < 0.25 ? "van" : q < 0.35 ? "taxi" : "car"; }, one = (x, y, t) => { const k = kind(); b.at(x, y, (b) => T.car(b, 0, 0, t, k === "taxi" ? "#ffc21f" : k === "bus" ? ["#1f7fd6", "#e8402c", "#2fa85a"][i % 3] : T.paint(Math.floor(r() * 10)), k), 0, 0.92); };
  if (r() < 0.55) one(-1.5 + r() * 2.6, gap - lane, 0); if (r() < 0.4) one(gap - lane, -1.3 + r() * 2.6, 3); if (r() < 0.4) one(-gap + lane, -1.3 + r() * 2.6, 1); if (r() < 0.4) one(-1.5 + r() * 2.6, -gap + lane, 2);
  scene.add(b.mesh(material));
}
window.town = (brands, drivers, teams, gas, sport) => {
  const scene = new THREE.Scene(); scene.background = new THREE.Color("#8fce55"); const named = new Map(evBlocks.map((c, i) => [`${c.row},${c.side}`, { ...brands[i], i }])); driverBlocks.forEach((c, i) => named.set(`${c.row},${c.side}`, { ...drivers[i], i })); teamBlocks.forEach((c, i) => named.set(`${c.row},${c.side}`, { ...teams[i], i })); named.set(`${myF1Block.row},${myF1Block.side}`, { mine: true }); gasBlocks.forEach((c, i) => named.set(`${c.row},${c.side}`, { ...gas[i], gas: true, i })); gasExtras.forEach((c, i) => named.set(`${c.row},${c.side}`, { extra: true, i })); sportBlocks.forEach((c, i) => named.set(`${c.row},${c.side}`, { ...sport[i], sport: true, i })); sportExtras.forEach((c) => named.set(`${c.row},${c.side}`, { square: true })); const oval = new Set([...arenaBlocks, ...f1ArenaBlocks].map((c) => `${c.row},${c.side}`));
  for (const c of grid()) { const key = `${c.row},${c.side}`, i = Math.abs(c.row * 7 + c.side * 13 + (c.row * c.side) % 5); if (oval.has(key)) continue; block(scene, { ...c, key, kind: [0, 1, 0, 2, 1, 0, 3, 1, 4, 0, 2, 5][i % 12] }, named); }
  { const b = new Bag(); arenaSite(b, random(4242)); scene.add(b.mesh(material)); }
  { const b = new Bag(); circuitSite(b, random(1950)); scene.add(b.mesh(material)); }
  const cx = PICTURE.x + PICTURE.w / 2, cy = PICTURE.y + PICTURE.h / 2; lights(scene, (cx / 32 + cy / 16) / 2, (cy / 16 - cx / 32) / 2, 100);
  // The photo is taken in tiles, since a software renderer has no canvas this large at twice the size.
  const K = 2, N = 5, M = 6, w = PICTURE.w / N, out = document.createElement("canvas"); out.width = PICTURE.w * SHARP; out.height = PICTURE.h * SHARP; const g = out.getContext("2d"); g.imageSmoothingQuality = "high"; for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const h = PICTURE.h / M, rect = { x: PICTURE.x + i * w, y: PICTURE.y + j * h, w, h }; g.drawImage(shoot(scene, rect, K * SHARP), i * w * SHARP, j * h * SHARP, w * SHARP, h * SHARP); }
  const small = document.createElement("canvas"); small.width = 1088; small.height = Math.round((1088 * PICTURE.h) / PICTURE.w); const sg = small.getContext("2d"); sg.imageSmoothingQuality = "high"; sg.drawImage(out, 0, 0, small.width, small.height);
  return [out.toDataURL("image/webp", 0.72), small.toDataURL("image/webp", 0.6)];
};
const SHARP = 1.25;
/** The thirteen businesses and the three steps of a building site, side by side, each on a ground that can be seen through. */
window.lots = () => {
  const names = ["travel", "taxi", "tow", "hospital", "truck", "angkot", "bus", "wash", "audio", "interior", "ac", "volt", "repair", 0, 1, 2], k = 1.25, out = document.createElement("canvas"); out.width = CUT.w * k * 5; out.height = CUT.h * k * 4; const g = out.getContext("2d"); g.imageSmoothingQuality = "high";
  names.forEach((n, i) => { const scene = new THREE.Scene(), b = new Bag(), r = random(i * 31 + 7); b.at(0, 0, (b) => { if (typeof n === "string") businesses[n](b, r); else site(b, n, r); }, 0, 0.98, H); scene.add(b.mesh(material)); lights(scene, 0, 0, 9); g.drawImage(shoot(scene, CUT, k * 2), (i % 5) * CUT.w * k, Math.floor(i / 5) * CUT.h * k, CUT.w * k, CUT.h * k); }); return [out.toDataURL("image/webp", 0.86)];
};
window.ready = true;
