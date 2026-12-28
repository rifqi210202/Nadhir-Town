// The drag strip in 3D, seen from behind your car. Drawn by the graphics card of the player and loaded only for a distance race.
// Your car stands at x = its meters, the nose to +x. Everything along the road is a set of pieces of 40 meters that comes back again and again.
import * as THREE from "three";
import { drop, makeStand, skinOf, wearLook } from "../cars/live.js";
import { ARC, blur, seen } from "../cars/roll.js";
import { detail, eye, ghost, layer, live } from "../cars/build.js";

const PIECE = 40, AHEAD = 6, LANE = 1.95, WALL = 5.2;
/** The colors of a place: sky, ground, light, and whether the lamps are on. */
const places = {
  day: { sky: "#7fd0ff", ground: "#86d95c", road: "#5d6773", sun: "#fff4dc", power: 2.2, soft: 1.5, night: false },
  sand: { sky: "#ffe6ae", ground: "#e8bf72", road: "#6a6a70", sun: "#ffe3ab", power: 2.3, soft: 1.4, night: false },
  beach: { sky: "#7fd6ff", ground: "#ffe9ae", road: "#5f6b78", sun: "#fff6de", power: 2.2, soft: 1.5, night: false },
  dusk: { sky: "#ff9fc0", ground: "#8f9a4c", road: "#5a5769", sun: "#ffc08a", power: 2, soft: 1.25, night: true },
  night: { sky: "#5b2a8f", ground: "#3a5a5c", road: "#454a63", sun: "#b9a6ff", power: 1.3, soft: 1.25, night: true },
};
const looks = { home: "day", bay: "beach", city: "day", gate: "dusk", bridge: "night", volcano: "sand", circuit: "night" };
const dice = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

/** A drawing as a material, for boards and banners. */
function sign(w, h, draw, soft = false) { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); draw(x, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return new THREE.MeshBasicMaterial({ map: t, transparent: soft, depthWrite: !soft }); }
const word = (text, back, front) => (x, w, h) => { x.fillStyle = back; x.fillRect(0, 0, w, h); x.strokeStyle = "#ffffff"; x.lineWidth = h * 0.07; x.strokeRect(h * 0.07, h * 0.07, w - h * 0.14, h - h * 0.14); x.fillStyle = front; x.textAlign = "center"; x.textBaseline = "middle"; x.font = `${h * 0.7}px "Lilita One", sans-serif`; x.fillText(text, w / 2, h * 0.54, w * 0.88); };
const checks = (cols, rows) => (x, w, h) => { for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { x.fillStyle = (i + j) % 2 ? "#14181f" : "#ffffff"; x.fillRect((i * w) / cols, (j * h) / rows, w / cols + 1, h / rows + 1); } };

/** Throws when the browser has no WebGL. Every car brings its look, and yours may bring a livery and a number plate.
 * @param {HTMLCanvasElement} canvas
 * @param {{ town: string; picture: string; meters: number; finish: string; cars: { look: any; skin?: HTMLCanvasElement | null; plate?: HTMLCanvasElement | null; spots?: { nose?: number[]; tail?: number[] } }[]; calm?: boolean; wet?: boolean; white?: boolean }} o */
export function createStrip(canvas, { town, picture, meters, finish, cars, calm = false, wet = false, white = false }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true }); renderer.autoClear = false; detail.value = 420; layer.value = 9; ghost.value = 0;
  const tone = places[looks[town] ?? "day"], scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(46, 1, 0.5, 420), trash = [], keep = (x) => (trash.push(x), x), sky = new THREE.Color(tone.sky); scene.background = sky; scene.fog = new THREE.Fog(sky, 70, 230);
  const sun = new THREE.DirectionalLight(tone.sun, tone.power); sun.position.set(-4, 9, 6); scene.add(sun, new THREE.HemisphereLight("#ffffff", tone.ground, tone.soft));
  const matte = (color, more) => keep(new THREE.MeshLambertMaterial({ color, ...more })), glossy = (color, more) => keep(new THREE.MeshPhongMaterial({ color, shininess: 80, specular: "#8899aa", ...more })), glow = (color) => keep(new THREE.MeshBasicMaterial({ color, fog: false }));
  const box = keep(new THREE.BoxGeometry(1, 1, 1)), ball = keep(new THREE.SphereGeometry(1, 14, 10)), bead = keep(new THREE.SphereGeometry(1, 7, 5)), pole = keep(new THREE.CylinderGeometry(1, 1, 1, 12)), cone = keep(new THREE.ConeGeometry(1, 1, 14));
  const at = new THREE.Object3D(), tint = new THREE.Color();
  /** Many copies of one shape in one go: [x, y, z, sx, sy, sz, color]. */
  const many = (shape, material, list) => { const m = new THREE.InstancedMesh(shape, material, list.length); list.forEach(([x, y, z, sx, sy, sz, c], i) => { at.position.set(x, y, z); at.scale.set(sx, sy, sz); at.updateMatrix(); m.setMatrixAt(i, at.matrix); if (c) m.setColorAt(i, tint.set(c)); }); m.frustumCulled = false; return m; };
  const one = (shape, material, x, y, z, sx, sy, sz) => { const m = new THREE.Mesh(shape, material); m.position.set(x, y, z); m.scale.set(sx, sy, sz); return m; };

  // Far away: the picture of the town. It never comes closer, like a real skyline.
  const far = new THREE.TextureLoader().load(picture, () => { ready = true; }); let ready = false; keep(far); far.colorSpace = THREE.SRGBColorSpace; far.wrapS = THREE.MirroredRepeatWrapping; far.repeat.set(3, 0.8); far.offset.set(-1, 0.2);
  const skyline = new THREE.Mesh(keep(new THREE.PlaneGeometry(960, 51)), keep(new THREE.MeshBasicMaterial({ map: far, fog: false }))); skyline.rotation.y = -Math.PI / 2; skyline.position.y = 23.5; scene.add(skyline);
  // The ground moves along with the camera. Nothing is drawn on it, so nobody sees that.
  const grass = matte(white ? "#f3f8fc" : tone.ground), floors = [-1, 1].map((s) => one(box, grass, 0, -0.52, s * (WALL + 225), 900, 1, 450)), road = one(box, glossy(tone.road, { shininess: wet ? 160 : 30, specular: wet ? "#bcd2e6" : "#38424d" }), 0, -0.52, 0, 700, 1, WALL * 2); scene.add(...floors, road);
  const rubber = matte("#363d47"), line = glow("#ffffff"), amber = glow("#ffd23f"); for (const lane of [LANE, -LANE]) for (const z of [-0.72, 0.72]) scene.add(one(box, rubber, 30, -0.017, lane + z, 170, 0.01, 0.34));

  const r = dice(town.length * 977 + 5), bright = ["#ff5b4d", "#ffc823", "#35b6ff", "#4fd16b", "#ffffff", "#ff86c3", "#9b7bff", "#ff9a3d"], skin = ["#ffe0bd", "#eebb8a", "#c98a55", "#8a5430"], pick = (l) => l[Math.floor(r() * l.length)];
  const roadside = () => { const g = new THREE.Group(), dash = []; for (let i = 0; i < 5; i++) dash.push([i * 8 + 2, -0.012, 0, 4, 0.01, 0.16]);
    g.add(many(box, amber, dash), one(box, line, PIECE / 2, -0.014, WALL - 0.7, PIECE, 0.01, 0.12), one(box, line, PIECE / 2, -0.014, 0.7 - WALL, PIECE, 0.01, 0.12));
    const wall = []; for (const z of [-WALL, WALL]) for (let i = 0; i < 10; i++) wall.push([i * 4 + 2, 0.36, z, 3.96, 0.78, 0.34, i % 2 ? "#ffffff" : "#e8352b"]); g.add(many(box, glossy("#ffffff"), wall)); return g; };
  const mast = (g, x) => { const steel = glossy("#dfe7ee"); for (const s of [-1, 1]) { g.add(one(pole, steel, x, 3.3, s * (WALL + 1), 0.09, 6.6, 0.09), one(box, steel, x, 6.6, s * (WALL + 0.2), 0.16, 0.12, 1.9), one(box, glossy("#2b3a4d"), x, 6.55, s * (WALL - 0.75), 0.4, 0.2, 0.9), one(box, tone.night ? glow("#fff6cf") : matte("#fffbe8"), x - 0.02, 6.43, s * (WALL - 0.75), 0.34, 0.06, 0.8));
    if (tone.night) { const pool = new THREE.Mesh(keep(new THREE.CircleGeometry(3.4, 28)), keep(new THREE.MeshBasicMaterial({ color: "#ffe9a8", transparent: true, opacity: 0.13, depthWrite: false, blending: THREE.AdditiveBlending }))); pool.rotation.x = -Math.PI / 2; pool.position.set(x, 0.004, s * 2.6); g.add(pool); } } };
  const people = matte("#ffffff");
  /** Steps full of people, under a roof. */
  const stand = (g, s) => { const steps = [], bodies = [], heads = [], arms = [], hue = pick(["#2f7de0", "#e0443a", "#3aa856"]); for (let i = 0; i < 4; i++) { const z = s * (WALL + 2.4 + i * 1.15), y = 0.5 + i * 0.72; steps.push([PIECE / 2, y / 2, z, PIECE - 3, y, 1.15, i % 2 ? "#f3f6f9" : hue]);
      for (let k = 0; k < 26; k++) { if (r() < 0.12) continue; const x = 2.4 + k * 1.38 + r() * 0.4, up = r() * 0.14, coat = pick(bright); bodies.push([x, y + 0.36 + up, z, 0.27, 0.4, 0.24, coat]); heads.push([x, y + 0.92 + up, z, 0.21, 0.22, 0.21, pick(skin)]); if (r() < 0.45) for (const q of [-1, 1]) arms.push([x, y + 0.86 + up, z + q * 0.3, 0.08, 0.26, 0.08, coat]); } }
    const roof = [[PIECE / 2, 5.5, s * (WALL + 4.3), PIECE - 2, 0.2, 5.4]], posts = [3, 14, 26, 37].map((x) => [x, 2.75, s * (WALL + 6.6), 0.1, 5.5, 0.1]); const flags = Array.from({ length: 12 }, (_, i) => [2.8 + i * 3.1, 5.2, s * (WALL + 1.62), 1.5, 0.42, 0.05, bright[i % 8]]);
    g.add(many(box, matte("#ffffff"), steps), many(bead, people, bodies), many(bead, people, heads), many(bead, people, arms), many(box, glossy(hue), roof), many(pole, glossy("#dfe7ee"), posts), many(box, matte("#ffffff"), flags)); };
  const trees = (g, s) => { const trunk = [], crown = [], bush = []; for (let i = 0; i < 6; i++) { const x = 3 + i * 6.6 + r() * 2, z = s * (WALL + 3.4 + r() * 5), k = 0.8 + r() * 0.5; trunk.push([x, 0.9 * k, z, 0.17 * k, 1.8 * k, 0.17 * k]); const c = pick(["#3fae3c", "#58c247", "#2f9a48"]); crown.push([x, 2.5 * k, z, 1.25 * k, 1.15 * k, 1.25 * k, c], [x + 0.5 * k, 3.25 * k, z + 0.2, 0.85 * k, 0.8 * k, 0.85 * k, c]); bush.push([x + 3, 0.3, s * (WALL + 1.7), 0.75, 0.5, 0.55, pick(["#49b944", "#6acb4e"])], [x + 3.7, 0.24, s * (WALL + 1.8), 0.5, 0.36, 0.45, "#3fa53f"]); }
    g.add(many(pole, matte("#94623a"), trunk), many(ball, matte(white ? "#dff0e6" : "#ffffff"), crown), many(ball, matte("#ffffff"), bush)); };
  const board = (g, x, s, c) => { const m = sign(512, 128, word(c[2], c[0], c[1])); keep(m.map); keep(m); const b = new THREE.Mesh(keep(new THREE.PlaneGeometry(8.4, 2.1)), m); b.position.set(x, 2.4, s * (WALL + 2)); b.rotation.y = -Math.PI / 2 - s * 0.55; g.add(b, one(pole, glossy("#dfe7ee"), x + 0.3, 0.8, s * (WALL + 2), 0.12, 1.6, 0.12)); };
  // Three kinds of roadside, two of each and three of the first, so what comes next is never the one you just passed.
  const ads = [["#0a5cc2", "#ffd23f", "GEMBUL OIL"], ["#e0352b", "#ffffff", "TURBO TEH"], ["#ffc21a", "#0b3a75", "BAN JAGO"], ["#14824a", "#ffffff", "KOPI NGEBUT"]], kinds = [(g) => { stand(g, -1); stand(g, 1); mast(g, 20); }, (g, i) => { trees(g, -1); trees(g, 1); mast(g, 20); board(g, 30, i % 2 ? 1 : -1, ads[i % 4]); }, (g, i) => { stand(g, -1); trees(g, 1); mast(g, 20); board(g, 28, 1, ads[(i + 2) % 4]); }];
  const pieces = Array.from({ length: 9 }, (_, i) => { const g = roadside(); kinds[i % 3](g, Math.floor(i / 3)); scene.add(g); return g; });

  // The arches: one every 250 meters, and the finish.
  const arch = (x, label, last) => { const g = new THREE.Group(), steel = glossy(last ? "#e8352b" : "#1767c4"), h = 6.2, m = sign(1024, 160, word(label, last ? "#e8352b" : "#0b4c9e", last ? "#ffffff" : "#ffd23f")); keep(m.map); keep(m); for (const s of [-1, 1]) g.add(one(box, steel, 0, h / 2, s * (WALL + 0.5), 0.5, h, 0.5)); g.add(one(box, steel, 0.2, h, 0, 0.4, 1.7, WALL * 2 + 1.5));
    const b = new THREE.Mesh(keep(new THREE.PlaneGeometry(WALL * 2 + 0.6, 1.5)), m); b.rotation.y = -Math.PI / 2; b.position.set(-0.05, h, 0); g.add(b);
    if (last) { const k = sign(512, 64, checks(24, 3)), f = sign(256, 1024, checks(3, 14)); for (const q of [k, f]) { keep(q.map); keep(q); } const low = new THREE.Mesh(keep(new THREE.PlaneGeometry(WALL * 2 + 0.6, 0.7)), k); low.rotation.y = -Math.PI / 2; low.position.set(-0.05, h - 1.15, 0); const ground = new THREE.Mesh(keep(new THREE.PlaneGeometry(2.4, WALL * 2 - 0.4)), f); ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0.004, 0); g.add(low, ground); } g.position.x = x; scene.add(g); return g; };
  const arches = []; for (let x = 250; x < meters; x += 250) arches.push(arch(x, `${x} m`, false)); arches.push(arch(meters, finish, true));
  // The start: a white line, and the tree of lights between the lanes.
  const start = new THREE.Group(), bulbs = [], treeX = 9; start.add(one(box, line, 2.4, -0.008, 0, 0.35, 0.012, WALL * 2 - 1.4), one(box, glossy("#22303f"), treeX, 1.35, 0, 0.28, 2.7, 0.34)); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const m = glow("#4a3b20"); bulbs.push([m, i]); start.add(one(ball, m, treeX - 0.12, 2.42 - i * 0.44, s * 0.31, 0.17, 0.17, 0.17)); } start.add(one(box, glossy("#ffc21a"), treeX, 2.82, 0, 0.36, 0.2, 0.9)); scene.add(start);

  // The cars get a scene of their own, because their paint is shared: first one is dressed and drawn, then the other.
  const crew = cars.map((c, i) => { const s = makeStand(c.look.model), own = new THREE.Scene(), body = new THREE.Group(); body.add(s.all); own.add(body); s.all.position.x = -(s.ends[0] + s.ends[1]) / 2; body.position.z = i ? -LANE : LANE; const skinned = c.skin ? skinOf(c.skin) : null; if (skinned) keep(skinned);
    if (c.plate && c.spots) for (const [end, side] of [["nose", 1], ["tail", -1]]) if (c.spots[end]) { const [x, y, wide, high] = c.spots[end], map = keep(new THREE.CanvasTexture(c.plate)), face = new THREE.Mesh(new THREE.PlaneGeometry(wide, high), new THREE.MeshBasicMaterial({ map, transparent: true })); face.position.set(x + side * 0.012, y, 0); face.rotation.y = (side * Math.PI) / 2; s.up.add(face); }
    const flames = [-0.36, 0.36].map((z) => { const g = new THREE.Group(), tail = -(s.ends[1] - s.ends[0]) / 2; for (const [k, c2, o] of [[1, "#2f8dff", 0.75], [0.55, "#d8f3ff", 0.95]]) { const f = new THREE.Mesh(cone, keep(new THREE.MeshBasicMaterial({ color: c2, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending }))); f.rotation.z = Math.PI / 2; f.scale.set(0.15 * k, 1.5 * k, 0.15 * k); f.position.x = -0.7 * k; g.add(f); } g.position.set(tail + 0.02, 0.3, z); g.visible = false; body.add(g); return g; });
    return { ...c, s, own, body, skinned, flames, tail: -(s.ends[1] - s.ends[0]) / 2, turn: [0, 0.4], fast: 0 }; });
  // Smoke of the tires, in a ring of puffs that are used again.
  const cloud = sign(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.45, "rgba(240,244,248,.75)"); g.addColorStop(1, "rgba(225,232,240,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }, true); keep(cloud.map); keep(cloud);
  const puffs = Array.from({ length: 36 }, () => { const m = new THREE.Sprite(keep(new THREE.SpriteMaterial({ map: cloud.map, transparent: true, opacity: 0, depthWrite: false }))); m.visible = false; scene.add(m); return { m, t: 9 }; }); let next = 0, owe = 0;
  const streaks = many(box, keep(new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0, depthWrite: false })), Array.from({ length: 40 }, () => [r() * 60 - 8, 0.5 + r() * 5, (r() < 0.5 ? -1 : 1) * (3.6 + r() * 1.3), 3.2, 0.025, 0.025])); scene.add(streaks);

  let ratio = Math.min(2, window.devicePixelRatio || 1), slow = 0, last = 0, w = 0, h = 0, zoom = 0, swing = 0, frames = 0, gone = false;
  const lost = (e) => e.preventDefault(); canvas.addEventListener("webglcontextlost", lost);
  const resize = () => { const a = canvas.clientWidth, b = canvas.clientHeight; if (!a || !b) return false; const W = Math.round(a * ratio), H = Math.round(b * ratio); if (canvas.width !== W || canvas.height !== H) renderer.setSize(W, H, false); w = a; h = b; return true; };
  return {
    /** Draws one moment. For each car: meters, speed in m/s, how fast the driven wheels turn when they slip, nitro, smoke 0 to 2 and how much the nose lifts. `lights` 0 to 3 yellow, 4 green, 5 red. `over` is for how many seconds your race is done.
     * @param {{ now: number; lights: number; over: number; cars: { s: number; v: number; slip?: number; boost: boolean; smoke: number; lift: number }[] }} f */
    draw({ now, lights, over, cars: list }) {
      if (gone || !resize()) return; const dt = Math.min(0.1, Math.max(0, (now - last) / 1000)); last = now; frames++;
      // A slow device gets fewer dots, so the race stays smooth.
      if (frames > 12 && dt > 0) { slow = slow * 0.92 + dt * 0.08; if (slow > 0.034 && ratio > 0.6) { ratio = Math.max(0.6, ratio * 0.8); slow = 0.02; } }
      canvas.dataset.turn = crew[0].turn.map((v) => v.toFixed(2)).join(" "); const me = list[0], x = me.s, first = Math.floor((x - 30) / PIECE); for (let i = 0; i < pieces.length; i++) { const k = first + ((((i - first) % 9) + 9) % 9); pieces[i].position.x = k * PIECE; pieces[i].visible = k - first <= AHEAD; }
      for (const a of arches) a.visible = a.position.x > x - 14 && a.position.x < x + 240; start.visible = x < 40; bulbs.forEach(([m, i]) => m.color.set(lights === 5 ? (i === 3 ? "#ff2d20" : "#4a3b20") : i === 3 ? (lights === 4 ? "#3dff6a" : "#17402a") : lights > i && lights < 4 ? "#ffc021" : "#4a3b20"));
      crew.forEach((c, i) => { const f = list[i], sink = Math.min(1, f.lift); c.body.position.x = f.s; c.body.rotation.z = sink * 0.05; c.body.position.y = calm ? 0 : Math.sin(now / 23 + i) * 0.006 * Math.min(1, f.v / 30); const w = [Math.max(f.v, f.slip ?? 0) / c.s.wheelR, f.v / c.s.wheelR]; c.fast = Math.max(blur(w[0]), blur(w[1])) * ARC; w.forEach((q, k) => { c.turn[k] = (c.turn[k] - seen(q) * dt) % (Math.PI * 2); }); c.s.wheels.forEach((q, k) => { q.rotation.z = c.turn[k < 2 ? 0 : 1]; });
        for (const m of c.flames) { m.visible = f.boost; m.scale.x = 0.8 + (calm ? 0.2 : Math.random() * 0.5); }
        if (f.smoke && (owe += dt * 26 * f.smoke) >= 1) { owe %= 1; const p = puffs[next++ % puffs.length]; p.t = 0; p.m.visible = true; p.m.position.set(f.s + c.tail + 0.5, 0.25, (i ? -LANE : LANE) + (next % 2 ? 0.72 : -0.72)); p.big = 0.3 + f.smoke * 0.22; } });
      for (const p of puffs) if (p.t < 1.4) { p.t += dt; p.m.position.y += dt * 0.7; p.m.position.x -= dt * 1.1; p.m.scale.setScalar(p.big * (1.4 + p.t * 3.4)); p.m.material.opacity = Math.max(0, 0.75 - p.t * 0.55); if (p.t >= 1.4) p.m.visible = false; }
      const rush = Math.min(1, me.v / 85); streaks.position.x = x; streaks.visible = !calm && rush > 0.3; streaks.material.opacity = (rush - 0.3) * 0.5 + (me.boost ? 0.25 : 0);
      // The camera hangs back when it goes fast, and comes around the car after the finish.
      zoom += ((me.boost ? 1 : 0) - zoom) * Math.min(1, dt * 4); swing = calm ? (over ? 1 : 0) : Math.min(1, over / 1.8); const e = swing * swing * (3 - 2 * swing), narrow = Math.max(0, Math.min(1, 1.7 - w / h)), away = 6.6 + rush * 0.7 + zoom * 0.7 + narrow * 1.6, turn = 0.3 + e * 2.15, shake = calm ? 0 : (rush * 0.012 + zoom * 0.014) * Math.sin(now / 19);
      cam.fov = 44 + rush * 10 + zoom * 6; cam.aspect = w / h; const mid = (LANE * (0.45 + 0.55 * e)) - narrow * 0.2; cam.position.set(x - Math.cos(turn) * away, 2.25 - e * 0.9 + shake, Math.min(WALL - 0.8, mid + Math.sin(turn) * away * (1 - e * 0.35))); cam.lookAt(x + 3.4 * (1 - e), 1 - e * 0.35, mid - 0.35 * (1 - e)); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
      for (const f of floors) f.position.x = x; road.position.x = x; skyline.visible = e < 0.3 || true; skyline.position.x = x + 210 * (e > 0.45 ? -1 : 1); skyline.rotation.y = e > 0.45 ? Math.PI / 2 : -Math.PI / 2;
      renderer.clear(); renderer.render(scene, cam);
      for (const c of crew) { if (c.body.position.x - x > 220 || (c.body.position.x < x - 14 && e < 0.1)) continue; wearLook(c.s, c.look); live.whirl.value = c.fast; live.skin.value = c.skinned; live.skinned.value = c.skinned ? 1 : 0; eye.copy(cam.position).sub(c.body.position).normalize(); renderer.render(c.own, cam); }
    },
    get load() { return renderer.info.render.triangles; }, get ready() { return ready; }, get ratio() { return ratio; },
    dispose() { gone = true; canvas.removeEventListener("webglcontextlost", lost); for (const c of crew) drop(c.own); scene.traverse((o) => o.isInstancedMesh && o.dispose()); for (const x of trash) x.dispose(); live.skin.value = null; live.skinned.value = 0; renderer.dispose(); },
  };
}
