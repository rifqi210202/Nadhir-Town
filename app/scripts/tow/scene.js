// The tow trucks in 3D, and the street where a car broke down. Photographed by render.mjs with the camera of the "front" pictures of the
// cars (scene.js in scripts/cars), so a car from public/cars fits in between. The nose of everything points to +x, and metres are metres.
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { ball, beam, box, bush, dice, group, hut, lamp, outline, place, tree, tube } from "./toys.js";

/** Metres in the picture, and dots per metre. `HOOK` is where the nose of a towed car goes, `ORIGIN` where the middle of the truck stands in the picture. */
const M = [6.9, 4.9], DPM = 165, SS = 3, HOOK = -1.98, MID = [4.75, 3.42];
const W = Math.round(M[0] * DPM), H = Math.round(M[1] * DPM), TILT = Math.PI / 6;
const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, preserveDrawingBuffer: true, premultipliedAlpha: false }); renderer.setClearColor(0, 0); renderer.setSize(W * SS, H * SS, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const room = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;

const shiny = (color, more) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 0.7, ...more });
const chrome = new THREE.MeshStandardMaterial({ color: "#e6edf3", metalness: 0.95, roughness: 0.16 }), rubber = new THREE.MeshStandardMaterial({ color: "#20262d", roughness: 0.8 }), steel = new THREE.MeshStandardMaterial({ color: "#56616d", roughness: 0.45, metalness: 0.35 });
const glass = new THREE.MeshPhysicalMaterial({ color: "#16222e", roughness: 0.08, clearcoat: 1, envMapIntensity: 1.1 }), yellow = shiny("#ffc21a"), white = shiny("#fbf7ea"), dark = new THREE.MeshStandardMaterial({ color: "#12171d", roughness: 0.9 });
const shine = (c, power) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: power, roughness: 0.3 }), amber = shine("#ff8a1f", 0.9), front = shine("#fff3c4", 0.55), red = shine("#e0242e", 0.4);

/** A shape seen from the side, as wide as `2 * half`, with round edges. */
function slab(pts, half, r, material, rounded = 0.12) {
  const v = pts.map(([x, y]) => new THREE.Vector2(x, y)), s = new THREE.Shape(), n = v.length;
  v.forEach((p, i) => { const a = v[(i + n - 1) % n], b = v[(i + 1) % n], k = pts[i][2] ?? rounded, from = p.clone().add(a.clone().sub(p).setLength(Math.min(k, a.distanceTo(p) / 2.01))), to = p.clone().add(b.clone().sub(p).setLength(Math.min(k, b.distanceTo(p) / 2.01))); if (i) s.lineTo(from.x, from.y); else s.moveTo(from.x, from.y); s.quadraticCurveTo(p.x, p.y, to.x, to.y); }); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 2 * (half - r), bevelEnabled: true, bevelSize: r, bevelThickness: r, bevelOffset: -r, bevelSegments: 8, curveSegments: 14 }), m = new THREE.Mesh(g, material); m.position.z = -(half - r); m.castShadow = m.receiveShadow = true; return m;
}
const wheel = (x, half, R, cap) => [-1, 1].map((s) => { const g = group(), turn = (m) => { m.rotation.x = Math.PI / 2; return m; };
  const tire = new THREE.LatheGeometry([[R * 0.6, -0.13], [R * 0.9, -0.14], [R * 0.98, -0.1], [R, 0], [R * 0.98, 0.1], [R * 0.9, 0.14], [R * 0.6, 0.13]].map(([a, b]) => new THREE.Vector2(a, b)), 56);
  g.add(turn(new THREE.Mesh(tire, rubber)), turn(tube(R * 0.64, R * 0.64, 0.2, dark, [0, 0, 0], { sides: 48 })));
  const disc = turn(tube(R * 0.6, R * 0.6, 0.03, cap, [0, 0, 0], { sides: 48 })), ring = new THREE.Mesh(new THREE.TorusGeometry(R * 0.61, 0.022, 12, 48), chrome), hub = ball(R * 0.2, chrome, [0, 0, s * 0.13], { s: [1, 1, 0.6] }); disc.position.set(0, 0, s * 0.105); ring.position.z = s * 0.12; g.add(disc, ring, hub);
  for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; g.add(ball(R * 0.075, dark, [Math.cos(a) * R * 0.4, Math.sin(a) * R * 0.4, s * 0.125], { s: [1, 1, 0.4] })); }
  g.position.set(x, R, s * (half - 0.1)); return g; });

/** `towing` lifts the bar under the nose of the car and pulls the chain tight. */
function truck(level, paint, towing) {
  const coat = shiny(paint), big = level > 2, half = 0.8 + level * 0.02, R = 0.33 + level * 0.012, base = 0.27, top = [1.56, 1.6, 1.74][level - 1], g = group(), axles = level > 1 ? [-1.08, -0.36] : [-0.76], nose = 1.5, fx = 0.98;
  // The cab: roof, windshield, hood. Every truck has a face of its own.
  const cab = level === 1 ? [[0.02, base], [0.02, top, 0.26], [0.66, top, 0.3], [0.93, 0.98, 0.1], [nose - 0.02, 0.9, 0.3], [nose, base, 0.12]] : level === 2 ? [[-0.02, base], [-0.02, top, 0.16], [0.7, top, 0.24], [1.02, 1.02, 0.08], [nose, 0.96, 0.16], [nose + 0.02, base, 0.1]] : [[-0.14, base], [-0.14, top, 0.14], [0.6, top, 0.2], [0.84, 1.14, 0.06], [nose + 0.02, 1.08, 0.16], [nose + 0.06, base, 0.1]];
  g.add(slab(cab, half, 0.1, coat));
  const [bx, by] = [cab[3][0], cab[3][1]], [rx, ry] = [cab[2][0], cab[2][1]], lean = Math.atan2(rx - bx, ry - by), long = Math.hypot(rx - bx, ry - by);
  const pane = box(0.05, long * 0.74, half * 1.62, glass, [0, 0, 0], { r: 0.024 }); pane.position.set((rx + bx) / 2 + 0.012 * Math.cos(lean), (ry + by) / 2 - 0.01, 0); pane.rotation.z = -lean; g.add(pane);
  for (const s of [-1, 1]) { const wiper = beam([bx - 0.02, by + 0.06, s * 0.1], [bx - 0.14, by + 0.26, s * 0.42], 0.011, dark); wiper.position.x += 0.045; g.add(wiper); }
  const back = cab[0][0] + 0.13, sill = by - 0.02, win = [[back, sill], [back, top - 0.17, 0.09], [rx - 0.09, top - 0.17, 0.09], [bx - 0.12, sill, 0.05]];
  g.add(slab(win, half + 0.012, 0.012, glass, 0.05), slab([[back - 0.03, sill - 0.05], [back - 0.03, sill - 0.015], [bx - 0.07, sill - 0.015], [bx - 0.07, sill - 0.05]], half + 0.016, 0.008, chrome, 0.01));
  if (level === 1) g.add(slab([[-0.0, top - 0.1], [0.03, top + 0.03, 0.1], [0.64, top + 0.03, 0.14], [0.72, top - 0.1, 0.05]], half + 0.005, 0.1, white, 0.08));
  // Door, stripe and handle on both sides.
  g.add(slab([[back - 0.05, 0.62], [back - 0.05, 0.72], [nose - 0.12, 0.72], [nose - 0.12, 0.62]], half + 0.008, 0.008, level === 3 ? yellow : white, 0.03));
  for (const s of [-1, 1]) { const z = s * (half + 0.006); g.add(box(0.012, sill - 0.36, 0.012, dark, [back - 0.045, 0.34, z], { r: 0.004 }), box(0.012, sill - 0.36, 0.012, dark, [bx - 0.1, 0.34, z], { r: 0.004 }), box(0.14, 0.035, 0.05, chrome, [back + 0.08, sill - 0.15, s * (half + 0.02)], { r: 0.015 }));
    g.add(beam([bx - 0.1, sill + 0.06, s * half], [bx + 0.02, sill + 0.16, s * (half + 0.17)], 0.016, dark), box(0.07, 0.2, 0.14, big ? chrome : coat, [bx + 0.02, sill + 0.1, s * (half + 0.18)], { r: 0.03 })); }
  // Arches, wheels and steps.
  const arch = (x) => [-1, 1].map((s) => { const m = new THREE.Mesh(new THREE.TorusGeometry(R + 0.055, 0.05, 14, 40, Math.PI), coat); m.position.set(x, R, s * (half - 0.015)); m.castShadow = true; const hole = tube(R + 0.05, R + 0.05, 0.06, dark, [0, 0, 0], { sides: 48 }); hole.rotation.x = Math.PI / 2; hole.position.set(x, R, s * (half - 0.02)); return [m, hole]; });
  for (const x of [fx, ...axles]) g.add(arch(x), wheel(x, half + 0.02, R, level === 1 ? white : big ? yellow : chrome));
  g.add([-1, 1].map((s) => box(0.42, 0.06, 0.12, big ? chrome : steel, [0.28, 0.2, s * (half - 0.02)], { r: 0.02 })));
  // The face.
  const f = cab.at(-1)[0]; g.add(box(0.14, 0.17, half * 2.06, level === 1 ? chrome : steel, [f, 0.25, 0], { r: 0.06 }), box(0.05, 0.25, half * 0.92, dark, [f, 0.5, 0], { r: 0.04 }), [0, 1, 2].map((i) => box(0.06, 0.03, half * 0.86, chrome, [f + 0.012, 0.53 + i * 0.075, 0], { r: 0.012 })));
  for (const s of [-1, 1]) { const z = s * half * 0.72; if (level === 1) { const c = tube(0.135, 0.135, 0.07, chrome, [0, 0, 0], { sides: 40, rz: Math.PI / 2 }); c.position.set(f, 0.64, z); g.add(c, ball(0.112, front, [f + 0.03, 0.64, z], { s: [0.45, 1, 1] })); } else g.add(box(0.07, 0.19, 0.27, chrome, [f, 0.54, z], { r: 0.04 }), box(0.08, 0.14, 0.21, front, [f + 0.01, 0.565, z], { r: 0.035 })); g.add(box(0.06, 0.06, 0.13, amber, [f + 0.035, 0.31, z], { r: 0.02 })); }
  if (level > 1) g.add([-1, 1].map((s) => beam([f + 0.13, 0.24, s * 0.34], [f + 0.13, 0.78, s * 0.34], 0.03, chrome)), [0.42, 0.74].map((y) => beam([f + 0.13, y, -0.36], [f + 0.13, y, 0.36], 0.03, chrome)));
  // Lamps on the roof.
  const lx = 0.3 - (big ? 0.1 : 0); if (level === 1) g.add(tube(0.14, 0.16, 0.05, dark, [lx, top + 0.02, 0]), tube(0.1, 0.13, 0.17, amber, [lx, top + 0.06, 0]), ball(0.1, amber, [lx, top + 0.23, 0], { s: [1, 0.6, 1] }));
  else g.add(box(0.2, 0.05, half * 1.5, dark, [lx, top, 0], { r: 0.02 }), [-1, 0, 1].map((k) => box(0.18, 0.13, half * 0.44, k ? amber : white, [lx, top + 0.045, k * half * 0.49], { r: 0.05 })));
  if (big) { g.add([-2, -1, 0, 1, 2].map((k) => ball(0.035, amber, [0.56, top - 0.0, k * 0.28]))); for (const s of [-1, 1]) g.add(tube(0.055, 0.055, 1.35, chrome, [-0.27, 0.55, s * (half - 0.1)]), tube(0.062, 0.062, 0.03, dark, [-0.27, 1.89, s * (half - 0.1)])); }
  // The bed with its tool boxes, and a striped board at the end.
  const end = level > 1 ? -1.52 : -1.3, long2 = -end - 0.02; g.add(box(long2, 0.16, half * 1.94, steel, [end / 2, 0.52, 0], { r: 0.04 }), box(long2 + 0.02, 0.05, half * 2.0, coat, [end / 2, 0.66, 0], { r: 0.02 }));
  for (const s of [-1, 1]) g.add(box(long2 * 0.88, 0.17, 0.24, coat, [end / 2 - 0.04, 0.69, s * (half - 0.14)], { r: 0.04 }), box(long2 * 0.8, 0.03, 0.02, chrome, [end / 2 - 0.04, 0.76, s * (half - 0.015)], { r: 0.008 }), box(0.05, 0.1, 0.16, red, [end - 0.01, 0.55, s * (half - 0.14)], { r: 0.02 }));
  g.add(Array.from({ length: 9 }, (_, i) => box(0.05, 0.11, (half * 1.2) / 9, i % 2 ? dark : yellow, [end - 0.005, 0.55, (i - 4) * (half * 1.2) / 9], { r: 0.008 })));
  // The crane: two arms that meet over the hook, a mast under them, and a winch.
  const tip = [HOOK + 0.12, big ? 1.86 : 1.7], foot = [-0.16, 0.74]; for (const s of [-1, 1]) g.add(beam([foot[0], foot[1], s * 0.36], [tip[0], tip[1], s * 0.1], big ? 0.075 : 0.062, yellow), beam([-0.86, 0.68, s * 0.36], [-0.92, foot[1] + (tip[1] - foot[1]) * (0.92 + foot[0]) / (foot[0] - tip[0]), s * 0.24], 0.045, steel));
  g.add(beam([-0.7, 1.07, -0.27], [-0.7, 1.07, 0.27], 0.035, steel), beam([-1.3, 1.36, -0.18], [-1.3, 1.36, 0.18], 0.035, steel), beam([-0.34, 0.8, -0.24], [-0.34, 0.8, 0.24], 0.11, chrome), beam([-0.34, 0.8, -0.17], [-0.34, 0.8, 0.17], 0.125, dark), beam([-0.34, 0.92, 0], [tip[0], tip[1] + 0.09, 0], 0.012, dark));
  g.add(beam([tip[0], tip[1], -0.13], [tip[0], tip[1], 0.13], 0.1, chrome), beam([tip[0], tip[1], -0.05], [tip[0], tip[1], 0.05], 0.115, dark));
  const low = towing ? 0.4 : 0.17, hx = tip[0] - 0.1, hy = towing ? 0.86 : 0.92; g.add(beam([hx, tip[1], 0], [hx, hy, 0], 0.016, dark));
  if (towing) for (const s of [-1, 1]) g.add(beam([hx, hy, 0], [HOOK - 0.02, low + 0.08, s * 0.42], 0.018, chrome)); 
  g.add(ball(0.06, yellow, [hx, hy, 0])); { const c = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.024, 12, 28, Math.PI * 1.45), chrome); c.position.set(hx, hy - 0.13, 0); c.rotation.set(0, Math.PI * 0.25, Math.PI * 0.85); c.castShadow = true; g.add(c); }
  // The bar that goes under the car.
  g.add(beam([end + 0.1, 0.46, 0], [HOOK - 0.06, low, 0], 0.055, steel), beam([HOOK - 0.06, low, -0.62], [HOOK - 0.06, low, 0.62], 0.05, yellow), [-1, 1].map((s) => box(0.3, 0.05, 0.22, dark, [HOOK - 0.16, low - 0.07, s * 0.5], { r: 0.02 })));
  return g;
}

function light(scene) {
  scene.environment = room; scene.environmentIntensity = 0.42; scene.add(new THREE.HemisphereLight("#eaf5ff", "#9ab487", 0.7));
  const sun = new THREE.DirectionalLight("#fff4de", 1.75), c = sun.shadow.camera; sun.position.set(-3, 9, 4.5); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); Object.assign(c, { left: -9, right: 9, top: 9, bottom: -9, near: 0.5, far: 30 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; sun.shadow.radius = 5; scene.add(sun);
}
/** One metre is `DPM` dots, and the truck stands at MID. */
function shoot(scene) {
  const cam = new THREE.OrthographicCamera(-MID[0], M[0] - MID[0], MID[1], MID[1] - M[1], 0.1, 90); cam.position.set(0, Math.sin(TILT) * 40, Math.cos(TILT) * 40); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(); renderer.render(scene, cam);
  const o = document.createElement("canvas"); o.width = W; o.height = H; const x = o.getContext("2d", { willReadFrequently: true }); x.imageSmoothingQuality = "high"; x.drawImage(renderer.domElement, 0, 0, W, H); return o;
}
const turned = (...list) => { const g = group(...list); g.rotation.y = -Math.PI / 4; return g; };

/** The street without anybody on it. */
window.street = () => {
  const r = dice(7), scene = new THREE.Scene(); light(scene); const strip = (z, d, c, y, h = 0.1) => box(40, h, d, c, [0, y - h, z], { r: 0.01, shade: false });
  const dash = Array.from({ length: 20 }, (_, i) => box(0.7, 0.02, 0.1, "#ffd23f", [-12 + i * 1.3, -0.012, 1.45], { r: 0.005, shade: false }));
  scene.add(turned(box(40, 0.1, 40, "#7cc84a", [0, -0.13, 0], { r: 0.01, shade: false }), strip(0.55, 3.9, "#66717d", 0), dash, strip(-1.5, 0.22, "#eef3f7", 0.09), strip(-2.2, 1.2, "#cfd6dc", 0.07), Array.from({ length: 30 }, (_, i) => box(0.03, 0.02, 1.2, "#b3bcc5", [-14 + i, 0.057, -2.2], { r: 0.004, shade: false })), strip(2.6, 0.22, "#eef3f7", 0.09), strip(3.3, 1.2, "#cfd6dc", 0.07),
    place(hut("#ffe2b8", "#e8553c", { w: 2, h: 1.3 }), -1.1, 0, -4.7, { s: 1 }), place(hut("#d6ecff", "#3b7fd0", { w: 1.8, h: 1.2 }), 2.3, 0, -4.9, {}), [[-3.4, -3.5, 0.8], [0.6, -3.7, 0.75], [4.2, -3.6, 0.9], [-5.3, -4.4, 1]].map(([x, z, k]) => place(tree(r, k), x, 0, z, { s: k })), [[-2.4, -3.2], [1.4, -3.3], [3.2, -3.2]].map(([x, z]) => place(bush(r, 0.7), x, 0, z)), lamp(-0.2, -1.9, 0.05, 2.1)));
  return shoot(scene).toDataURL("image/webp", 0.88);
};
/** All trucks on one sheet: a row for the free hook and a row for a car behind. Everything is cut to the same box. */
window.trucks = (paints) => {
  const list = [false, true].flatMap((towing) => paints.map((p, i) => { const scene = new THREE.Scene(); light(scene); const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: 0.36 })); floor.receiveShadow = true; scene.add(floor, turned(truck(i + 1, p, towing))); return shoot(scene); }));
  let l = W, t = H, r = 0, b = 0; for (const o of list) { const d = o.getContext("2d").getImageData(0, 0, W, H).data; for (let y = 0, i = 3; y < H; y++) for (let x = 0; x < W; x++, i += 4) if (d[i] > 6) { l = Math.min(l, x); r = Math.max(r, x + 1); t = Math.min(t, y); b = Math.max(b, y + 1); } }
  const w = r - l, h = b - t, sheet = document.createElement("canvas"); sheet.width = w * paints.length; sheet.height = h * 2; const x = sheet.getContext("2d"); list.forEach((o, i) => x.drawImage(o, l, t, w, h, (i % paints.length) * w, Math.floor(i / paints.length) * h, w, h));
  return { url: sheet.toDataURL("image/webp", 0.9), book: { frame: [W, H], box: [l, t, w, h], metre: DPM, mid: MID.map((v) => Math.round(v * DPM)), hook: HOOK } };
};
window.ready = true;
