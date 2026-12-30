// The motor show in 3D: the hall with every booth, its cars and its crew. Drawn by the graphics card of the player, and loaded only when the show opens.
import * as THREE from "three";
import { drop, makeStand, wearLook } from "../cars/live.js";
import { detail, eye, ghost, layer, live } from "../cars/build.js";
import { sign } from "../school/live.js";
import { ARM, booth, CARS, figure, hall, moment, PEOPLE, people, SIGN, spotOf } from "./parts.js";
import { nameplate, poseOf, spinAt, viewFrom } from "./views.js";

/** Like at the dealers, the picture never gets less sharp by itself. */
const sharp = () => Math.min(2, Math.max(1, window.devicePixelRatio || 1)), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
/** A car for far away: the same shape with few faces, and the photographs of the car on it, see scripts/cars/shell.js. */
function farCar(shell) {
  const N = shell.wide, pos = [], uv = [], color = [], put = (part, move) => part.idx.forEach((v, k) => { const p = part.pos, c = part.color[Math.floor(k / 3)], [x, y, z] = move(p[v * 3], p[v * 3 + 1], p[v * 3 + 2]); pos.push(x, y, z); if (c) { uv.push(1 - 8 / N, 1 - 8 / N); color.push((c & 255) / 255, ((c >> 8) & 255) / 255, ((c >> 16) & 255) / 255); } else { uv.push(part.uv[k * 2] / N, part.uv[k * 2 + 1] / N); color.push(1, 1, 1); } });
  put(shell.near, (x, y, z) => [x, y + shell.lift, z]); for (const at of shell.wheels) for (const k of [-1, 1]) put(shell.disc, (x, y, z) => [at + x * k, shell.R + y, k * shell.out + z * k]);
  const M = N / 2, skin = new Uint32Array(shell.skin[1]); for (let j = M - 20; j < M; j++) skin.fill(0xffffffff, j * M + M - 20, j * M + M); const map = new THREE.DataTexture(new Uint8Array(skin.buffer), M, M); map.generateMipmaps = true; map.minFilter = THREE.LinearMipmapLinearFilter; map.magFilter = THREE.LinearFilter; map.anisotropy = 4; map.needsUpdate = true;
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute("color", new THREE.Float32BufferAttribute(color, 3)); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map, vertexColors: true, side: THREE.DoubleSide })), [a, e] = shell.ends, all = new THREE.Group();
  m.position.x = -(a + e) / 2; const pool = new THREE.Mesh(new THREE.CircleGeometry(1, 28), new THREE.MeshBasicMaterial({ color: "#10202e", transparent: true, opacity: 0.32, depthWrite: false })); pool.rotation.x = -Math.PI / 2; pool.scale.set((e - a) / 2 + 0.05, shell.half + 0.05, 1); pool.position.y = 0.012; all.add(pool, m); return all;
}

/** Throws when the browser has no WebGL. Then soft.js draws the same hall.
 * @param {HTMLCanvasElement} canvas
 * @param {{ booths: { id: string; name: string; color: string; luxury: boolean; off: number }[]; paints: Record<string, string>; makeShell: typeof import("../cars/shell.js")["makeShell"]; folder: string; calm?: boolean }} o */
export function createFair(canvas, { booths, paints, makeShell, folder, calm = false }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true }); renderer.autoClear = false; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false; detail.value = 700; layer.value = 9; ghost.value = 0; live.whirl.value = 0;
  const n = booths.length, scene = new THREE.Scene(), distant = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, 1, 0.3, 260), trash = [], keep = (x) => (trash.push(x), x), air = new THREE.Color("#dcecf6"); scene.background = air; scene.fog = new THREE.Fog(air, 45, 150);
  const sun = new THREE.DirectionalLight("#fff4de", 2.1); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.04; scene.add(sun, sun.target, new THREE.HemisphereLight("#ffffff", "#d3dbe6", 2.1));
  const paint = keep(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })), melt = (bag) => { const m = bag.mesh(paint); keep(m.geometry); return m; }; { const floor = melt(hall(n)); floor.castShadow = false; scene.add(floor); }
  const stands = booths.map((b, i) => { const g = new THREE.Group(), { x, y } = spotOf(i, n), m = sign(768, 128, nameplate(b)); keep(m.map); keep(m); const f = new THREE.Mesh(keep(new THREE.PlaneGeometry(SIGN.w, SIGN.h)), m); f.position.set(0, SIGN.z + SIGN.h / 2, SIGN.y); g.add(melt(booth(b)), f); g.position.set(x, 0, y); scene.add(g); return g; });
  // People: every kind of person is drawn once for everybody of that kind.
  const crowd = people(booths), kinds = Array.from({ length: PEOPLE }, (_, v) => { const all = crowd.filter((p) => p.v === v), f = figure(v), make = (bag) => { const base = melt(bag), m = new THREE.InstancedMesh(base.geometry, paint, all.length); m.castShadow = true; m.frustumCulled = false; scene.add(m); return m; }; return { all, dress: make(f.dress), body: make(f.body), arm: make(f.arm) }; });
  const spot = new THREE.Matrix4(), joint = new THREE.Matrix4(), turn = new THREE.Euler(0, 0, 0, "YXZ"), q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1), where = new THREE.Vector3(), dye = new THREE.Color();
  const folk = (t, depth) => { const near = want.at < 0 ? 1e9 : 46; for (const k of kinds) { let c = 0; for (const p of k.all) { if (p.y > depth || Math.hypot(p.x - cam.position.x, p.y - cam.position.z) > near) continue; const m = moment(p, t, calm); spot.compose(where.set(m.x, m.z, m.y), q.setFromEuler(turn.set(0, -m.turn, 0)), one); k.dress.setMatrixAt(c, spot); k.body.setMatrixAt(c, spot); joint.compose(where.set(ARM[0], ARM[2], ARM[1]), q.setFromEuler(turn.set(-m.lift, 0, m.side)), one).premultiply(spot); k.arm.setMatrixAt(c, joint); k.dress.setColorAt(c, dye.set(p.color)); c++; } for (const m of [k.dress, k.body, k.arm]) { m.count = c; m.instanceMatrix.needsUpdate = true; } if (k.dress.instanceColor) k.dress.instanceColor.needsUpdate = true; } };
  // Light that falls on the stage in front of you.
  const beam = keep(new THREE.MeshBasicMaterial({ color: "#fff6d0", transparent: true, opacity: 0.035, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false })), cone = keep(new THREE.CylinderGeometry(0.14, 1.25, 5.3, 28, 1, true)), beams = [-1, 1].map((s) => { const m = new THREE.Mesh(cone, beam); m.position.set(s * 0.55, 3.05, 0.95); m.rotation.z = s * -0.17; return m; }), lights = new THREE.Group(); lights.add(...beams); const over = new THREE.Scene(); over.add(lights);

  // The cars of the booth you look at are the real ones, each in a scene of its own because their paint is shared. All others are the light ones.
  const near = new Map(), far = new Map(), waits = []; let want = { at: -1, cars: [], heroes: [] }, gone = false, dirty = true, busy = false;
  const make = (model) => { const s = makeStand(model), own = new THREE.Scene(), g = new THREE.Group(); g.add(s.all); own.add(g); s.all.position.x = -(s.ends[0] + s.ends[1]) / 2; return { s, own, g, look: { model, paint: paints[model], lift: 0 }, spot: null }; };
  const clear = (c) => drop(c.own), place = (i, k) => { const { x, y } = spotOf(i, n), c = CARS[k]; return { x: x + c.x, y: c.z, z: y + c.y, h: c.h }; };
  let slow = 0, drew = false, shown = 0, last = 0, w = 0, h = 0, frames = 0, now = 0, pose = null, to = poseOf(-1, n), zoom = 1, turned = 0, dip = 0, moved = -1e9, shade = null, away = 0;
  const lost = (e) => { e.preventDefault(); away = performance.now(); }, found = () => { away = 0; shade = null; dirty = true; }; canvas.addEventListener("webglcontextlost", lost); canvas.addEventListener("webglcontextrestored", found);
  const resize = () => { const a = canvas.clientWidth, b = canvas.clientHeight; if (!a || !b) return false; const ratio = sharp(), W = Math.round(a * ratio), H = Math.round(b * ratio); if (canvas.width !== W || canvas.height !== H) { renderer.setSize(W, H, false); dirty = true; } w = a; h = b; return true; };
  /** Makes at most one car at a time, the ones in front of you first, so the hall keeps moving. */
  const build = () => {
    for (const [id, c] of near) if (!want.cars.includes(id)) { clear(c); near.delete(id); dirty = true; }
    const next = want.cars.find((id) => !near.has(id)); if (next && now - moved > 220 /* somebody who runs past the booths does not have to wait for their cars */) { near.set(next, make(next)); dirty = true; return; }
    if (busy) return; const from = want.at < 0 ? { x: 0, y: 40 } : spotOf(want.at, n), close = (x, d) => want.at >= 0 && Math.hypot(x.x - from.x, x.z - from.y) < d; for (const [key, c] of far) if (c?.userData.k && !close(c.userData, 34)) { distant.remove(c); drop(c); far.delete(key); }
    const all = waits.filter((x) => !far.has(x.key) && (!x.k || close(x, 17))).sort((a, b) => a.k - b.k || Math.hypot(a.x - from.x, a.z - from.y) - Math.hypot(b.x - from.x, b.z - from.y))[0]; if (!all) return; busy = true; far.set(all.key, null);
    makeShell({ look: { model: all.model, paint: paints[all.model], lift: 0 } }, folder).then((s) => { busy = false; if (gone) return; const c = farCar(s); c.position.set(all.x, all.y, all.z); c.rotation.y = -all.h; c.userData = all; distant.add(c); far.set(all.key, c); dirty = true; }).catch(() => { busy = false; });
  };
  return {
    /** Which booth you look at, or -1 for the whole hall, which cars stand there with the chosen one first, and the three cars of every booth. @param {{ at: number; cars: string[]; heroes: string[][] }} o */
    set({ at, cars, heroes }) {
      if (at !== want.at) { to = poseOf(at, n); zoom = 1; turned = dip = 0; moved = now; if (calm || !frames) pose = { ...to }; } if (!waits.length) heroes.forEach((l, i) => l.slice(0, 3).forEach((model, k) => waits.push({ key: `${i}:${k}`, model, i, k, ...place(i, k) })));
      want = { at, cars: at < 0 ? [] : cars.slice(0, 3), heroes }; dirty = true;
    },
    /** @param {number} t */
    look(t) {
      if (gone || !resize()) return; const dt = clamp((t - last) / 1000, 0, 0.1); if (drew) slow = slow * 0.7 + Math.min(1000, t - last) * 0.3; drew = false; last = now = t; pose ??= { ...to }; build();
      const still = t - moved > 1400; if (!dirty && still && (calm || (slow > 90 && t - shown < slow * 8))) return; dirty = false; drew = true; shown = t; frames++; /* A device that needs long for a picture moves the people less often. The picture stays as sharp. */ const e = calm ? 1 : Math.min(1, dt * 3.4); for (const k of ["x", "y", "z", "yaw", "tilt", "wide"]) pose[k] += (to[k] - pose[k]) * e;
      const v = viewFrom(pose, w / h, turned, dip, zoom); cam.fov = v.fov; cam.aspect = w / h; cam.position.set(...v.at); cam.lookAt(...v.to); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
      // What stands behind the camera, or between it and the booth, is left out.
      const deep = cam.position.z - 3; stands.forEach((g) => { g.visible = g.position.z < deep; }); folk(t, deep + 2.4);
      const reach = Math.max(15, pose.wide * 0.75), key = `${Math.round(pose.x / 3)} ${Math.round(pose.z / 3)} ${Math.round(reach / 5)} ${stands.filter((g) => g.visible).length}`; if (key !== shade) { shade = key; sun.target.position.set(pose.x, 0, pose.z - 2); sun.position.set(pose.x + 12, 30, pose.z + 17); const c = sun.shadow.camera; Object.assign(c, { left: -reach, right: reach, top: reach, bottom: -reach, near: 1, far: 90 }); c.updateProjectionMatrix(); renderer.shadowMap.needsUpdate = true; }
      renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.clear(); renderer.render(scene, cam); renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
      const here = want.at, full = here >= 0 && want.cars.every((id) => near.has(id)); for (const c of distant.children) { const u = c.userData; c.visible = u.z < deep + 1 && !(u.i === here && full); if (!u.k) c.rotation.y = -(u.h + spinAt(t, calm)); } renderer.render(distant, cam);
      if (full) want.cars.forEach((id, k) => { const c = near.get(id), p = place(here, k); c.spot ??= { ...p }; for (const z of ["x", "y", "z"]) c.spot[z] += (p[z] - c.spot[z]) * (calm ? 1 : Math.min(1, dt * 5)); if (Math.hypot(p.x - c.spot.x, p.z - c.spot.z) > 0.02) moved = t; const a = p.h + (k ? 0 : spinAt(t, calm)); c.g.position.set(c.spot.x, c.spot.y + 0.01, c.spot.z); c.g.rotation.y = -a; live.whirl.value = 0; live.skin.value = null; live.skinned.value = 0; wearLook(c.s, c.look); c.g.updateMatrixWorld(); eye.copy(cam.position).sub(c.g.position).normalize(); renderer.render(c.own, cam); });
      if (here >= 0) { const { x, y } = spotOf(here, n); lights.position.set(x, 0, y); renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.render(over, cam); }
      canvas.dataset.frames = String(frames); canvas.dataset.near = full ? want.cars.join() : ""; canvas.dataset.far = String([...far.values()].filter(Boolean).length);
    },
    /** The booth under a spot of the picture, or -1. @param {number} px @param {number} py */
    hit(px, py) { let best = -1, near = 0.16; stands.forEach((g, i) => { if (!g.visible) return; const p = new THREE.Vector3(g.position.x, 1.6, g.position.z).project(cam); if (p.z > 1) return; const d = Math.hypot(((p.x + 1) / 2 - px) * (w / h), (1 - p.y) / 2 - py); if (d < near) { near = d; best = i; } }); return best; },
    drag(x, y) { turned = clamp(turned - x, -48, 48); dip = clamp(dip + y, -8, 34); dirty = true; }, zoom(k) { zoom = clamp(zoom * k, 0.8, 3.4); dirty = true; },
    get ratio() { return sharp(); }, get lost() { return !!away && performance.now() - away > 1000; },
    dispose() { gone = true; canvas.removeEventListener("webglcontextlost", lost); canvas.removeEventListener("webglcontextrestored", found); for (const c of near.values()) clear(c); drop(distant); for (const x of trash) x.dispose(); for (const k of kinds) for (const m of [k.dress, k.body, k.arm]) m.dispose(); live.skin.value = null; live.skinned.value = 0; renderer.dispose(); },
  };
}
