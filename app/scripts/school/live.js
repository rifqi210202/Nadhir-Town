// The training ground of the driving school in 3D. Drawn by the graphics card of the player and loaded only for a lesson.
// The ground is that of school.ts: x to the right, z to the viewer, and a heading that grows when the car turns right.
import * as THREE from "three";
import { drop, makeStand, skinOf, wearLook } from "../cars/live.js";
import { ARC, blur, seen } from "../cars/roll.js";
import { detail, eye, ghost, layer, live } from "../cars/build.js";

const rad = (d) => (d * Math.PI) / 180, dice = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const parked = [["honda-brio-2019", "#ffc21a"], ["vw-beetle-1967", "#4fb4ff"], ["honda-brio-2019", "#e8443a"], ["vw-beetle-1967", "#7cc84a"]];
/** A drawing as a material, for signs. */
function sign(w, h, draw, soft = false) { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); draw(x, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return new THREE.MeshBasicMaterial({ map: t, transparent: soft }); }
const word = (text, back, front) => (x, w, h) => { x.fillStyle = back; x.fillRect(0, 0, w, h); x.strokeStyle = "#ffffff"; x.lineWidth = h * 0.06; x.strokeRect(h * 0.06, h * 0.06, w - h * 0.12, h - h * 0.12); x.fillStyle = front; x.textAlign = "center"; x.textBaseline = "middle"; x.font = `${h * 0.62}px "Lilita One", sans-serif`; x.fillText(text, w / 2, h * 0.54, w * 0.9); };
const round = (text, back, edge, front, sides) => (x, w) => { const r = w / 2, shape = (k) => { x.beginPath(); if (sides) for (let i = 0; i < sides; i++) { const a = ((i + 0.5) * 2 * Math.PI) / sides; x.lineTo(r + Math.cos(a) * k, r + Math.sin(a) * k); } else x.arc(r, r, k, 0, 7); x.closePath(); x.fill(); }; x.fillStyle = edge; shape(r * 0.98); x.fillStyle = back; shape(r * 0.84); x.fillStyle = front; x.textAlign = "center"; x.textBaseline = "middle"; x.font = `${w * (text.length > 2 ? 0.3 : 0.5)}px "Lilita One", sans-serif`; x.fillText(text, r, w * 0.53); };

/** Throws when the browser has no WebGL.
 * @param {HTMLCanvasElement} canvas
 * @param {{ lesson: import("../../src/game/school.ts").Lesson; poses: { x: number; z: number; h: number; back: boolean }[]; picture: string; school: string; learner: string; guide: boolean; car: { look: any; skin?: HTMLCanvasElement | null; plate?: HTMLCanvasElement | null; spots?: { nose?: number[]; tail?: number[] } }; calm?: boolean }} o */
export function createSchool(canvas, { lesson, poses, picture, school, learner, guide, car, calm = false }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true }); renderer.autoClear = false; detail.value = 420; layer.value = 9; ghost.value = 0;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(46, 1, 0.3, 420), trash = [], keep = (x) => (trash.push(x), x), sky = new THREE.Color("#8ad6ff"); scene.background = sky; scene.fog = new THREE.Fog(sky, 60, 210);
  const sun = new THREE.DirectionalLight("#fff4dc", 2.2); sun.position.set(-5, 10, 6); scene.add(sun, new THREE.HemisphereLight("#ffffff", "#86d95c", 1.5));
  const matte = (color, more) => keep(new THREE.MeshLambertMaterial({ color, ...more })), glossy = (color) => keep(new THREE.MeshPhongMaterial({ color, shininess: 80, specular: "#8899aa" })), glow = (color, more) => keep(new THREE.MeshBasicMaterial({ color, ...more }));
  const cube = keep(new THREE.BoxGeometry(1, 1, 1)), ball = keep(new THREE.SphereGeometry(1, 14, 10)), pole = keep(new THREE.CylinderGeometry(1, 1, 1, 14)), spike = keep(new THREE.CylinderGeometry(0.22, 1, 1, 16)), pad = keep(new THREE.PlaneGeometry(1, 1)), at = new THREE.Object3D(), tint = new THREE.Color();
  /** Many copies of one shape in one go: [x, y, z, sx, sy, sz, color, turn]. */
  const many = (shape, material, list) => { const m = new THREE.InstancedMesh(shape, material, list.length); list.forEach(([x, y, z, sx, sy, sz, c, h = 0], i) => { at.position.set(x, y, z); at.rotation.set(0, -h, 0); at.scale.set(sx, sy, sz); at.updateMatrix(); m.setMatrixAt(i, at.matrix); if (c) m.setColorAt(i, tint.set(c)); }); m.frustumCulled = false; return m; };
  const one = (shape, material, x, y, z, sx, sy, sz, h = 0) => { const m = new THREE.Mesh(shape, material); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.y = -h; return m; };
  /** Something flat on the ground. Every kind has a height of its own, so they never flicker. */
  const flat = (material, x, z, l, w, h, y) => { const m = new THREE.Mesh(pad, material), g = new THREE.Group(); m.rotation.x = -Math.PI / 2; m.scale.set(l, w, 1); g.add(m); g.position.set(x, y, z); g.rotation.y = -h; return g; };

  const spots = [...lesson.cones, ...poses.map((p) => [p.x, p.z]), ...lesson.solids.map((s) => s.at)], xs = spots.map((p) => p[0]), zs = spots.map((p) => p[1]), x0 = Math.min(...xs) - 9, x1 = Math.max(...xs) + 9, z0 = Math.min(...zs) - 8, z1 = Math.max(...zs) + 8, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  // Far away: the picture of the town, on the inside of a big drum.
  let ready = false; const far = keep(new THREE.TextureLoader().load(picture, () => { ready = true; }, undefined, () => { ready = true; })); far.colorSpace = THREE.SRGBColorSpace; far.wrapS = THREE.MirroredRepeatWrapping; far.repeat.set(8, 0.8); far.offset.set(0, 0.2);
  const drum = new THREE.Mesh(keep(new THREE.CylinderGeometry(200, 200, 46, 64, 1, true)), glow("#ffffff", { map: far, side: THREE.BackSide, fog: false })); drum.position.set(cx, 20, cz); scene.add(drum);
  scene.add(flat(matte("#86d95c"), cx, cz, 900, 900, 0, -0.06), flat(matte("#e9edf1"), cx, cz, x1 - x0 + 0.8, z1 - z0 + 0.8, 0, -0.04), flat(matte("#7d8894"), cx, cz, x1 - x0, z1 - z0, 0, -0.03));
  // The road under the way, with a white edge.
  if (lesson.road) for (const [wide, color, y] of [[lesson.road + 0.3, "#ffffff", -0.02], [lesson.road, "#5d6773", -0.012]]) {
    const p = [], idx = [], row = [{ ...poses[0], x: poses[0].x - Math.cos(poses[0].h) * 3, z: poses[0].z - Math.sin(poses[0].h) * 3 }, ...poses], e = poses[poses.length - 1]; row.push({ ...e, x: e.x + Math.cos(e.h) * 4, z: e.z + Math.sin(e.h) * 4 });
    row.forEach((q, i) => { for (const s of [-0.5, 0.5]) p.push(q.x - Math.sin(q.h) * wide * s, y, q.z + Math.cos(q.h) * wide * s); if (i) idx.push(2 * i - 2, 2 * i - 1, 2 * i, 2 * i, 2 * i - 1, 2 * i + 1); });
    const g = keep(new THREE.BufferGeometry()); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setIndex(idx); g.computeVertexNormals(); scene.add(new THREE.Mesh(g, matte(color, { side: THREE.DoubleSide })));
  }
  // Arrows along the way, for a first try: blue forwards, orange backwards.
  if (guide) { const arrow = keep(new THREE.ShapeGeometry(new THREE.Shape([[-0.3, -0.34], [0.02, 0], [-0.3, 0.34], [0, 0.34], [0.34, 0], [0, -0.34]].map(([x, y]) => new THREE.Vector2(x, y))))); arrow.rotateX(-Math.PI / 2); const list = poses.flatMap((p, i) => (i % 14 === 7 ? [[p.x, p.back ? 0.012 : 0.008, p.z, 1, 1, 1, p.back ? "#ff9a2e" : "#8fdcff", p.h + (p.back ? Math.PI : 0)]] : [])); scene.add(many(arrow, glow("#ffffff", { transparent: true, opacity: 0.8 }), list)); }

  // The school: a yellow building with a blue roof, windows, and its name. It stands past the end of the ground, where you see it from the start.
  const r = dice(lesson.id.length * 811 + 7), house = new THREE.Group(), glass = glossy("#a9e2fb"), name = sign(1024, 160, word(school, "#0b4c9e", "#ffd23f")); keep(name.map); keep(name);
  house.add(one(cube, matte("#ffd36b"), 0, 2.6, 0, 6, 5.2, 18), one(cube, glossy("#1767c4"), 0, 5.35, 0, 6.8, 0.5, 18.8), one(cube, matte("#ff8a3d"), 0, 0.35, 0, 6.2, 0.7, 18.2), one(cube, glossy("#ffffff"), -3.05, 1.5, 0, 0.2, 3, 2.8), one(cube, glass, -3.16, 1.45, 0, 0.1, 2.7, 2.3), one(cube, matte("#e8443a"), -3.8, 3.2, 0, 1.8, 0.2, 3.8)); house.add(many(cube, glass, [-7.2, -4.4, 4.4, 7.2].flatMap((z) => [[-3.05, 1.7, z, 0.12, 1.3, 1.7], [-3.05, 4.1, z, 0.12, 1, 1.7]])));
  const board = new THREE.Mesh(keep(new THREE.PlaneGeometry(13, 2)), name); board.rotation.y = -Math.PI / 2; board.position.set(-3.1, 6.7, 0); house.add(board, one(cube, glossy("#0b3a73"), -2.95, 6.7, 0, 0.2, 2.2, 13.3)); house.add(one(pole, glossy("#dfe7ee"), -4.5, 4, 8.4, 0.08, 8, 0.08), one(cube, matte("#e8352b"), -4.5, 7.6, 7.5, 0.05, 0.45, 1.7), one(cube, matte("#ffffff"), -4.5, 7.15, 7.5, 0.05, 0.45, 1.7));
  house.position.set(x1 + 9, 0, cz); scene.add(house);
  const trunks = [], crowns = [], tree = (x, z) => { const k = 0.8 + r() * 0.7, c = ["#3fae3c", "#58c247", "#2f9a48"][Math.floor(r() * 3)]; trunks.push([x, 0.9 * k, z, 0.17 * k, 1.8 * k, 0.17 * k]); crowns.push([x, 2.5 * k, z, 1.25 * k, 1.15 * k, 1.25 * k, c], [x + 0.5 * k, 3.3 * k, z + 0.2, 0.85 * k, 0.8 * k, 0.85 * k, c]); };
  for (let x = x0; x < x1 + 4; x += 5 + r() * 3) { tree(x, z0 - 2.5 - r() * 4); tree(x + 2, z1 + 3.5 + r() * 5); } for (let z = z0; z < z1; z += 5 + r() * 2) tree(x0 - 3 - r() * 4, z); scene.add(many(pole, matte("#94623a"), trunks), many(ball, matte("#ffffff"), crowns));
  // Tires along the edge, like on a real training ground.
  const tires = []; for (let x = x0 + 1; x < x1; x += 2.6) for (const z of [z0 + 0.7, z1 - 0.7]) tires.push([x, 0.18, z, 0.42, 0.36, 0.42, Math.round(x) % 2 ? "#ffffff" : "#e8443a"]); scene.add(many(pole, matte("#ffffff"), tires));

  // Walls, in red and white, or the walls of a garage.
  const bits = []; for (const s of lesson.solids) if (s.car === undefined) { const along = s.l >= s.w, long = along ? s.l : s.w, n = Math.max(1, Math.round(long / 1.4)), high = s.tall ? 1.5 : 0.75; for (let i = 0; i < n; i++) { const d = ((i + 0.5) / n - 0.5) * long; bits.push([s.at[0] + (along ? d : 0), high / 2, s.at[1] + (along ? 0 : d), along ? long / n - 0.02 : s.l, high, along ? s.w : long / n - 0.02, s.tall ? (i % 2 ? "#4c9be0" : "#5fb0f2") : i % 2 ? "#ffffff" : "#e8352b"]); } if (s.tall) bits.push([s.at[0], 1.56, s.at[1], s.l + 0.12, 0.12, s.w + 0.12, "#ffffff"]); }
  if (bits.length) scene.add(many(cube, matte("#ffffff"), bits));

  // The cones. One that was hit flies off and lies there.
  const cones = lesson.cones.map(([x, z]) => ({ x, z, y: 0, vx: 0, vz: 0, t: -1, lean: 0, way: 0 })), n = cones.length, body = new THREE.InstancedMesh(spike, glossy("#ff6a1a"), Math.max(1, n)), band = new THREE.InstancedMesh(spike, glossy("#ffffff"), Math.max(1, n)), foot = new THREE.InstancedMesh(cube, matte("#d9480f"), Math.max(1, n)); body.frustumCulled = band.frustumCulled = foot.frustumCulled = false; body.count = band.count = foot.count = n; scene.add(body, band, foot);
  const part = new THREE.Object3D(), whole = new THREE.Object3D(), mix = new THREE.Matrix4(), axis = new THREE.Vector3();
  const setCone = (i) => { const c = cones[i]; whole.position.set(c.x, c.y, c.z); whole.quaternion.setFromAxisAngle(axis.set(Math.sin(c.way), 0, -Math.cos(c.way)), -c.lean); whole.updateMatrix(); for (const [m, y, sx, sy] of [[foot, 0.03, 0.4, 0.06], [body, 0.33, 0.165, 0.6], [band, 0.34, 0.125, 0.17]]) { part.position.set(0, y, 0); part.scale.set(sx, sy, sx); part.updateMatrix(); m.setMatrixAt(i, mix.multiplyMatrices(whole.matrix, part.matrix)); m.instanceMatrix.needsUpdate = true; } };
  const stand = () => cones.forEach((c, i) => { [c.x, c.z] = lesson.cones[i]; c.t = -1; c.y = c.lean = 0; setCone(i); }); stand();

  // What has to be done: lines, lights, signs and the box.
  const lamps = [], goals = lesson.steps.map((s, i) => { const g = new THREE.Group(), h = rad(s.h), side = s.w / 2 + 0.5; g.position.set(s.at[0], 0, s.at[1]); g.rotation.y = -h; scene.add(g);
    // Inside this group x is the way you drive and z is to your right.
    const post = (z, y, w, m, x = 0) => { g.add(one(pole, glossy("#dfe7ee"), x + 0.06, y / 2, z, 0.06, y, 0.06)); const f = new THREE.Mesh(pad, m); f.scale.set(w, w, 1); f.rotation.y = -Math.PI / 2; f.position.set(x - 0.02, y, z); g.add(f); };
    if (s.kind === "gate") { const m = glow("#3ddc6a", { transparent: true, opacity: 0.5 }); g.add(flat(m, 0, 0, 0.28, s.w - 0.4, 0, 0.006)); return { g, m, s, high: 1.7 }; }
    if (s.kind === "box") { const m = glow("#ffd23f"), fill = glow("#3ddc6a", { transparent: true, opacity: 0.25 }); g.add(flat(fill, 0, 0, s.l, s.w, 0, 0.004)); for (const k of [-1, 1]) { g.add(flat(m, 0, (k * s.w) / 2, s.l, 0.12, 0, 0.01)); if (!s.nose || k > 0) g.add(flat(m, (k * s.l) / 2, 0, 0.12, s.w, 0, 0.01)); } if (s.nose) { const p = sign(128, 128, (x) => { x.fillStyle = "#ffffff"; x.beginPath(); for (const [a, b] of [[64, 12], [112, 66], [80, 66], [80, 116], [48, 116], [48, 66], [16, 66]]) x.lineTo(a, b); x.fill(); }, true); keep(p.map); keep(p); const a = flat(p, 0, 0, 1.1, 1.1, 0, 0.012); a.rotation.y = -h - Math.PI / 2 + h; g.add(a); } return { g, m: fill, s, high: 2.3 }; }
    g.add(flat(glow(s.kind === "brake" ? "#ffc21a" : "#ffffff"), 0, 0, 0.4, s.w - 0.4, 0, 0.007));
    if (s.kind === "stop") { const m = sign(256, 256, round("STOP", "#d92b20", "#ffffff", "#ffffff", 8), true); keep(m.map); keep(m); for (const k of [-1, 1]) post(k * side, 2.2, 1.15, m, 0.3); return { g, s, high: 2.2 }; }
    if (s.kind === "brake") { const m = sign(256, 256, round("40", "#ffffff", "#1767c4", "#1767c4"), true); keep(m.map); keep(m); for (const k of [-1, 1]) post(k * side, 1.9, 1, m); return { g, s, high: 2.2 }; }
    const set = []; for (const k of [-1, 1]) { g.add(one(pole, glossy("#3a4653"), 3.4, 1, k * side, 0.08, 2, 0.08), one(cube, glossy("#20303f"), 3.35, 2.2, k * side, 0.4, 1.75, 0.62), one(cube, glossy("#ffc21a"), 3.4, 2.2, k * side, 0.36, 1.95, 0.8)); ["#ff3b2f", "#ffc021", "#3dff6a"].forEach((c, j) => { const m = glow("#444"); set.push([m, c, j]); g.add(one(ball, m, 3.14, 2.72 - j * 0.52, k * side, 0.1, 0.2, 0.2)); }); }
    // A crossing for people, behind the line.
    for (let k = -3; k <= 3; k++) g.add(flat(glow("#ffffff"), 1.7, (k * s.w) / 7.6, 1.6, 0.36, 0, 0.006)); lamps[i] = set; return { g, s, high: 3 }; });
  const pointer = new THREE.Group(), needle = one(keep(new THREE.ConeGeometry(0.42, 0.8, 4)), glossy("#3ddc6a"), 0, 0, 0, 1, 1, 1); needle.rotation.x = Math.PI; pointer.add(needle); scene.add(pointer);

  // Cars have a scene of their own, because their paint is shared: each one is dressed and then drawn.
  const makeCar = (look) => { const s = makeStand(look.model), own = new THREE.Scene(), g = new THREE.Group(); g.add(s.all); own.add(g); s.all.position.x = -(s.ends[0] + s.ends[1]) / 2; for (const w of s.wheels) w.rotation.order = "YXZ"; return { s, own, g, look }; };
  const mine = makeCar(car.look), skinned = car.skin ? keep(skinOf(car.skin)) : null; if (car.plate && car.spots) for (const [end, side] of [["nose", 1], ["tail", -1]]) if (car.spots[end]) { const [x, y, wide, high] = car.spots[end], f = new THREE.Mesh(new THREE.PlaneGeometry(wide, high), new THREE.MeshBasicMaterial({ map: keep(new THREE.CanvasTexture(car.plate)), transparent: true })); f.position.set(x + side * 0.012, y, 0); f.rotation.y = (side * Math.PI) / 2; mine.s.up.add(f); }
  // The sign on the roof that every learner drives with.
  const roof = new THREE.Box3(), hull = mine.s.up.children.filter((m) => m !== mine.s.pods && !Object.values(mine.s.kits).includes(m)); for (const m of hull) roof.expandByObject(m); const plate = sign(512, 128, word(learner, "#ffd23f", "#0b3a73")); keep(plate.map); keep(plate); const top = new THREE.Group(), yellow = keep(new THREE.MeshBasicMaterial({ color: "#ffc21a" })); top.add(one(cube, yellow, 0, 0.16, 0, 0.24, 0.32, 1.12)); for (const k of [-1, 1]) { const f = new THREE.Mesh(new THREE.PlaneGeometry(1.08, 0.28), plate); f.position.set(k * 0.125, 0.16, 0); f.rotation.y = (k * Math.PI) / 2; top.add(f); } top.position.set(-0.1, roof.max.y - 0.02, 0); mine.s.up.add(top);
  const others = lesson.solids.filter((s) => s.car !== undefined), crew = {}; for (const s of others) crew[parked[s.car][0]] ??= makeCar({ model: parked[s.car][0], paint: parked[s.car][1], lift: 0 });

  let ratio = Math.min(2, window.devicePixelRatio || 1), slow = 0, last = 0, w = 0, h = 0, frames = 0, gone = false, yaw = null, high = lesson.above ? 1 : 0, spin = [0, 0], swing = 0, triangles = 0;
  const lost = (e) => e.preventDefault(); canvas.addEventListener("webglcontextlost", lost);
  const resize = () => { const a = canvas.clientWidth, b = canvas.clientHeight; if (!a || !b) return false; const W = Math.round(a * ratio), H = Math.round(b * ratio); if (canvas.width !== W || canvas.height !== H) renderer.setSize(W, H, false); w = a; h = b; return true; };
  return {
    /** Draws one moment. `down` are the cones that were hit, `above` looks from high up, and `over` is for how many seconds the lesson is done.
     * @param {{ now: number; x: number; z: number; h: number; v: number; steer: number; step: number; clear: boolean; down: number[]; above: boolean; over: number }} f */
    draw(f) {
      if (gone || !resize()) return; const now = f.now, dt = Math.min(0.1, Math.max(0, (now - last) / 1000)); last = now; frames++;
      // A slow device gets fewer dots, so the lesson stays smooth.
      if (frames > 12 && dt > 0) { slow = slow * 0.92 + dt * 0.08; if (slow > 0.034 && ratio > 0.6) { ratio = Math.max(0.6, ratio * 0.8); slow = 0.02; } }
      const c = Math.cos(f.h), s = Math.sin(f.h);
      if (!f.down.length && cones.some((q) => q.t >= 0)) stand();
      for (const i of f.down) if (cones[i].t < 0) { const q = cones[i], away = Math.sign(f.v || 1), side = Math.sign(-(q.x - f.x) * s + (q.z - f.z) * c) || 1, go = 1.5 + Math.abs(f.v) * 0.45; q.t = 0; q.vx = c * away * go - s * side * 1.2; q.vz = s * away * go + c * side * 1.2; q.way = Math.atan2(q.vz, q.vx); }
      cones.forEach((q, i) => { if (q.t < 0 || q.t > 0.75) return; q.t += dt; const k = Math.min(1, q.t / 0.6); q.x += q.vx * dt * (1 - k); q.z += q.vz * dt * (1 - k); q.y = calm ? 0.16 * k : Math.sin(k * Math.PI) * 0.35 + 0.16 * k; q.lean = k * (Math.PI / 2 + 0.12); setCone(i); });
      const beat = calm ? 0.5 : 0.5 + 0.5 * Math.sin(now / 260); goals.forEach((g, i) => { if (g.m) { g.m.opacity = i === f.step ? 0.25 + beat * 0.4 : i < f.step ? 0.08 : 0.16; } }); lamps.forEach((set, i) => set?.forEach(([m, color, j]) => m.color.set(j === (f.step > i || (f.step === i && f.clear) ? 2 : 0) ? color : "#38424d")));
      const goal = goals[f.step]; pointer.visible = !!goal && !f.over && (goal.s.kind !== "box" || Math.hypot(goal.s.at[0] - f.x, goal.s.at[1] - f.z) > 5); if (goal) { pointer.position.set(goal.s.at[0], goal.high + 0.6 + beat * 0.25, goal.s.at[1]); pointer.rotation.y = now / 700; }
      yaw ??= f.h; const turn = Math.atan2(Math.sin(f.h - yaw), Math.cos(f.h - yaw)); yaw += turn * (calm ? 1 : Math.min(1, dt * 3.2)); high += ((f.above ? 1 : 0) - high) * (calm ? 1 : Math.min(1, dt * 4)); swing = calm ? 0 : Math.min(1, f.over / 1.6); const e = swing * swing * (3 - 2 * swing), look = yaw + e * 2.3, narrow = Math.max(0, Math.min(1, 1.5 - w / h)), near = (1 - high) * (6 + narrow * 1.8) + high * (5.2 + narrow * 1.5), up = (1 - high) * (3.3 + narrow * 0.8) + high * (10.5 + narrow * 3.5), ahead = (1 - high) * 2.8 + high * 1.2, k = 1 - e;
      cam.fov = 48; cam.aspect = w / h; cam.position.set(f.x - Math.cos(look) * near, up * (1 - e * 0.45), f.z - Math.sin(look) * near); cam.lookAt(f.x + Math.cos(look) * ahead * k, 0.4 + e * 0.3, f.z + Math.sin(look) * ahead * k); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
      renderer.info.autoReset = false; renderer.info.reset(); renderer.clear(); renderer.render(scene, cam);
      const paint = (one, look, skin, fast) => { wearLook(one.s, look); live.whirl.value = fast; live.skin.value = skin; live.skinned.value = skin ? 1 : 0; one.g.updateMatrixWorld(); eye.copy(cam.position).sub(one.g.position).normalize(); renderer.render(one.own, cam); };
      for (const o of others) { const one = crew[parked[o.car][0]]; if (Math.hypot(o.at[0] - f.x, o.at[1] - f.z) > 60) continue; one.g.position.set(o.at[0], 0, o.at[1]); one.g.rotation.y = -rad(o.h ?? 0); paint(one, { ...one.look, paint: parked[o.car][1] }, null, 0); }
      const rate = f.v / mine.s.wheelR; spin[0] = (spin[0] - seen(Math.abs(rate)) * Math.sign(rate) * dt) % (Math.PI * 2); mine.s.wheels.forEach((q, i) => { q.rotation.set(0, i > 1 ? -f.steer : 0, spin[0]); }); mine.g.position.set(f.x, 0, f.z); mine.g.rotation.y = -f.h; mine.s.up.rotation.x = calm ? 0 : Math.max(-0.05, Math.min(0.05, -f.steer * f.v * 0.016)); paint(mine, car.look, skinned, blur(Math.abs(rate)) * ARC); triangles = renderer.info.render.triangles;
    },
    /** Back behind the car at once, for a new try. */
    home() { yaw = null; swing = 0; stand(); },
    get load() { return triangles; }, get ready() { return ready; }, get ratio() { return ratio; },
    dispose() { gone = true; canvas.removeEventListener("webglcontextlost", lost); drop(mine.own); for (const c of Object.values(crew)) drop(c.own); scene.traverse((o) => o.isInstancedMesh && o.dispose()); for (const x of trash) x.dispose(); live.skin.value = null; live.skinned.value = 0; live.whirl.value = 0; renderer.dispose(); },
  };
}
