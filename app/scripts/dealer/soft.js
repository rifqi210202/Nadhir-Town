// The dealer for a browser whose graphics card will not help. The same ground, bay, cars and cameras as in live.js. The faces are painted dot by dot, with a note of how near
// each dot is, so nothing shows through anything else. The sky, the signs and the cars come from scripts/cars/pen.js.
import { card, createPen } from "../cars/pen.js";
import { arms, mechanic, site, SITE, wrench } from "./parts.js";
import { VIEWS, viewFrom } from "./views.js";

const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = (t) => t * t * (3 - 2 * t), SUN = (() => { const l = Math.hypot(26, 40, 30); return [26 / l, 40 / l, 30 / l]; })(), HAZE = [154, 220, 255], NEAR = 0.4;
const srgb = (v) => 255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.min(1, v) ** (1 / 2.4) - 0.055);
/** The faces of a bag with their color in the light of live.js. */
function bake(bag) {
  const n = bag.p.length / 9, color = new Uint8Array(n * 3), p = new Float32Array(bag.p), nx = bag.n, c = bag.c;
  for (let i = 0; i < n; i++) { const o = i * 9, m = [0, 1, 2].map((k) => (nx[o + k] + nx[o + 3 + k] + nx[o + 6 + k]) / 3), l = Math.hypot(...m) || 1, sun = (2.3 * Math.max(0, (m[0] * SUN[0] + m[1] * SUN[1] + m[2] * SUN[2]) / l)) / Math.PI, up = 0.5 + m[1] / l / 2, sky = [0.82, 0.9, 1], land = [0.58, 0.58, 0.39], warm = [1, 0.87, 0.64]; for (let k = 0; k < 3; k++) color[i * 3 + k] = Math.min(255, srgb(((c[o + k] + c[o + 3 + k] + c[o + 6 + k]) / 3) * (sun * warm[k] + (1.9 * (sky[k] * up + land[k] * (1 - up))) / Math.PI))); }
  return { n, p, color, eyes: new Float32Array(n * 9) };
}
/** Takes and gives the same as createDealer in live.js.
 * @param {HTMLCanvasElement} canvas
 * @param {Parameters<typeof import("./live.js")["createDealer"]>[1] & { makeShell: typeof import("../cars/shell.js")["makeShell"]; folder: string }} o
 * @returns {ReturnType<typeof import("./live.js")["createDealer"]>} */
export function createDealerSoft(canvas, { dealer, track, picture, words, calm = false, makeShell, folder }) {
  const pen = createPen(canvas, { picture, fov: 50, tall: 0.23, pale: 1, land: "#86d45a", steady: true }), { g } = pen, world = bake(site({ ...dealer, track })), lift = bake(arms()), man = bake(mechanic(dealer.color)), tool = bake(wrench(dealer.color));
  const signs = [[words.bay, SITE.signs.bay], [words.gate, SITE.signs.gate]].map(([text, [x, y, z, w, h]]) => ({ img: card(text, "#0b3a73", "#ffd23f", Math.round((86 * w) / h)), at: [x, z + h / 2, y + 0.2], q: [[x - w / 2, z, y + 0.2], [x + w / 2, z, y + 0.2], [x + w / 2, z + h, y + 0.2], [x - w / 2, z + h, y + 0.2]] }));
  /** The most dots the ground is painted with. It never goes down by itself. */
  const MOST = 650000, film = document.createElement("canvas"), paint = film.getContext("2d"); let image = null, dots = null, near = null, w = 0, h = 0;
  const spots = { bay: null, lane: null }, wants = { bay: null, lane: null }; let gone = false, dirty = true, frames = 0, spin = 0, yaw = null, up = 0, high = 0, busy = -1e9, now = 0, moved = -1e9, last = 0, pose = { ...VIEWS.home }, to = { ...VIEWS.home }, zoom = 1, turned = 0, dip = 0;
  const swap = (k, car) => { if (wants[k] === car) return; wants[k] = car; if (!car) { spots[k] = null; dirty = true; return; } makeShell({ ...car, look: { lift: 0, ...car.look } }, folder).then((s) => { if (!gone && wants[k] === car) { spots[k] = s; dirty = true; } }).catch(() => {}); };

  /** Paints faces into the dots. `move` puts something that moves in its place. */
  const faces = (cam, { n, p, color, eyes }, move) => {
    const { at: [ex, ey, ez], f, r, u, focal } = cam, cx = w / 2, cy = h / 2, v = [0, 0, 0];
    for (let i = 0; i < n * 9; i += 3) { let x = p[i], y = p[i + 1], z = p[i + 2]; if (move) { move(x, y, z, v); [x, y, z] = v; } x -= ex; y -= ey; z -= ez; eyes[i] = x * r[0] + z * r[2]; eyes[i + 1] = x * u[0] + y * u[1] + z * u[2]; eyes[i + 2] = x * f[0] + y * f[1] + z * f[2]; }
    const flat = (ax, ay, ka, bx, by, kb, dx, dy, kd, rgb, k) => {
      const area = (bx - ax) * (dy - ay) - (by - ay) * (dx - ax); if (Math.abs(area) < 1e-6) return; const y0 = Math.max(0, Math.ceil(Math.min(ay, by, dy) - 0.5)), y1 = Math.min(h - 1, Math.floor(Math.max(ay, by, dy) - 0.5)); if (y0 > y1) return; const x0 = Math.max(0, Math.ceil(Math.min(ax, bx, dx) - 0.5)), x1 = Math.min(w - 1, Math.floor(Math.max(ax, bx, dx) - 0.5)); if (x0 > x1) return;
      const m = 1 / area, bX = (dy - ay) * m, bY = -(dx - ax) * m, dX = -(by - ay) * m, dY = (bx - ax) * m, zX = (kb - ka) * bX + (kd - ka) * dX, far = 3 / (ka + kb + kd), fog = clamp((far - 90) / 170, 0, 1), c = 0xff000000 | ((rgb[k + 2] + (HAZE[2] - rgb[k + 2]) * fog) << 16) | ((rgb[k + 1] + (HAZE[1] - rgb[k + 1]) * fog) << 8) | (rgb[k] + (HAZE[0] - rgb[k]) * fog);
      for (let Y = y0; Y <= y1; Y++) { const P = (x0 + 0.5 - ax) * bX + (Y + 0.5 - ay) * bY, Q = (x0 + 0.5 - ax) * dX + (Y + 0.5 - ay) * dY; let from = x0, end = x1; for (let e = 0; e < 3; e++) { const val = e === 0 ? P : e === 1 ? Q : 1 - P - Q, inc = e === 0 ? bX : e === 1 ? dX : -bX - dX; if (inc > 1e-9) from = Math.max(from, x0 + Math.ceil((-1e-4 - val) / inc)); else if (inc < -1e-9) end = Math.min(end, x0 + Math.floor((-1e-4 - val) / inc)); else if (val < -1e-4) end = -1; }
        let d = ka + (kb - ka) * P + (kd - ka) * Q + (from - x0) * zX; for (let X = from, o = Y * w + from; X <= end; X++, o++, d += zX) if (d > near[o]) { near[o] = d; dots[o] = c; } }
    };
    for (let i = 0; i < n; i++) {
      const o = i * 9, da = eyes[o + 2], db = eyes[o + 5], dd = eyes[o + 8]; if (da < NEAR && db < NEAR && dd < NEAR) continue;
      if (da >= NEAR && db >= NEAR && dd >= NEAR) { const ka = 1 / da, kb = 1 / db, kd = 1 / dd; flat(cx + eyes[o] * focal * ka, cy - eyes[o + 1] * focal * ka, ka, cx + eyes[o + 3] * focal * kb, cy - eyes[o + 4] * focal * kb, kb, cx + eyes[o + 6] * focal * kd, cy - eyes[o + 7] * focal * kd, kd, color, i * 3); continue; }
      // A part of it is behind the camera: that part is cut off.
      const q = []; for (let k = 0; k < 3; k++) { const a = o + k * 3, b = o + ((k + 1) % 3) * 3, A = eyes[a + 2], B = eyes[b + 2]; if (A >= NEAR) q.push([eyes[a], eyes[a + 1], A]); if (A >= NEAR !== B >= NEAR) { const t = (NEAR - A) / (B - A); q.push([eyes[a] + (eyes[b] - eyes[a]) * t, eyes[a + 1] + (eyes[b + 1] - eyes[a + 1]) * t, NEAR]); } } const s = q.map(([x, y, z]) => [cx + (x * focal) / z, cy - (y * focal) / z, 1 / z]); for (let k = 2; k < s.length; k++) flat(...s[0], ...s[k - 1], ...s[k], color, i * 3);
    }
  };
  const turnedBy = (x, y, z, a, tilt = 0, ox = 0, oy = 0) => { const c = Math.cos(a), s = Math.sin(a), tc = Math.cos(tilt), ts = Math.sin(tilt); return (px, py, pz, v) => { const qy = py * tc - pz * ts + oy, qz = py * ts + pz * tc, qx = px + ox; v[0] = x + qx * c + qz * s; v[1] = y + qy; v[2] = z - qx * s + qz * c; }; };
  /** The whole picture: sky, ground, everybody who works, signs and cars. */
  const shot = (at, look, fov, t, cars) => {
    pen.aim(at, look, fov); const W = canvas.width, H = canvas.height, k = Math.min(1, Math.sqrt(MOST / (W * H))), a = Math.max(1, Math.round(W * k)), b = Math.max(1, Math.round(H * k)); if (a !== w || b !== h) { w = a; h = b; film.width = w; film.height = h; image = paint.createImageData(w, h); dots = new Uint32Array(image.data.buffer); near = new Float32Array(w * h); } dots.fill(0); near.fill(0);
    const d = look.map((v, i) => v - at[i]), l = Math.hypot(...d), f = d.map((v) => v / l), flat = Math.hypot(f[0], f[2]), r = [-f[2] / flat, 0, f[0] / flat], cam = { at, f, r, u: [(-f[0] * f[1]) / flat, flat, (-f[2] * f[1]) / flat], focal: h / 2 / Math.tan((fov * Math.PI) / 360) };
    faces(cam, world); const on = t - busy < 2600, [lx, ly] = SITE.lift, mx = lx + (on ? 1.1 : 2.9), mz = ly + (on ? 1.9 : 2.6), my = 0.1 + (calm || !on ? 0 : Math.abs(Math.sin(t / 140)) * 0.05), way = on ? Math.PI + 0.5 : 0.25, swing = calm ? -0.5 : on ? -0.9 + Math.sin(t / 70) * 0.5 : -0.35 + Math.sin(t / 600) * 0.12;
    faces(cam, lift, (x, y, z, v) => { v[0] = x + lx; v[1] = y + 0.1 + high; v[2] = z + ly; }); faces(cam, man, turnedBy(mx, my, mz, way)); faces(cam, tool, turnedBy(mx, my, mz, way, swing, 0.27, 0.95)); paint.putImageData(image, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(film, 0, 0, W, H);
    const hidden = (p) => { const e = pen.see(...p); if (e[2] < 1) return true; const X = Math.floor((pen.sx(e) / W) * w), Y = Math.floor((pen.sy(e) / H) * h); return X >= 0 && Y >= 0 && X < w && Y < h && near[Y * w + X] > 1.03 / e[2]; };
    for (const s of signs) if (at[2] > s.at[2] + 0.5 && !hidden(s.at)) pen.paste(s.img, s.q.map((q) => pen.see(...q)), 10);
    const behind = { near, w, h }; for (const c of cars.filter((c) => c.shell).sort((m, n) => Math.hypot(n.x - at[0], n.z - at[2]) - Math.hypot(m.x - at[0], m.z - at[2]))) { const far = Math.hypot(c.x - at[0], c.z - at[2]); if (pen.shows(c.x, c.z, 3)) pen.drive({ ...c, up: c.y, behind }, far); }
    if (on && !calm) for (let i = 0; i < 10; i++) { const q = (((t - busy) / 2600) * 6 + i / 10) % 1, n = i * 2.4; pen.ball(lx + Math.cos(n) * q * 1.6, 0.9 + high + q * 0.9 - q * q * 1.6, ly + 0.9 + Math.sin(n) * q, 0.07 * (1.4 - q), 0.07 * (1.4 - q), "#fff3b0", 1); }
    canvas.dataset.frames = String(++frames);
  };
  const parked = () => (spots.bay ? [{ shell: spots.bay, x: SITE.lift[0], z: SITE.lift[1], y: 0.12 + high, h: Math.PI / 2 }] : []);
  const begin = (t) => { if (gone) return 0; const dt = pen.start(t); now = t; return dt; };
  return {
    set({ view, bay = null, lane = null }) { if (to.name !== view) { to = { ...VIEWS[view] }; zoom = 1; turned = dip = 0; if (!frames || calm) pose = { ...to }; moved = now; } swap("bay", bay); swap("lane", lane); dirty = true; },
    work() { busy = now || performance.now(); },
    look(t) {
      const on = t - busy < 2600, goal = spots.bay ? (on ? 1.55 : 0.75) : 0, still = Math.abs(goal - high) < 0.01 && t - moved > 900, size = canvas.width !== Math.round(canvas.clientWidth * pen.ratio) || canvas.height !== Math.round(canvas.clientHeight * pen.ratio); if (!dirty && still && !on && !size && last) return; const dt = begin(t); if (!dt) return; dirty = false; last = pen.ready && still && !on ? t : 0; high += (goal - high) * (calm ? 1 : Math.min(1, dt * 3)); const k = calm ? 1 : Math.min(1, dt * 5); for (const q of ["x", "y", "z", "yaw", "tilt", "wide"]) pose[q] += (to[q] - pose[q]) * k;
      const v = viewFrom(pose, canvas.width / canvas.height, turned, dip, zoom), cars = parked(); if (spots.lane) cars.push({ shell: spots.lane, x: SITE.waits[0], z: SITE.waits[1], y: 0.05, h: Math.PI / 2 }); shot(v.at, v.to, v.fov, t, cars);
    },
    draw(f) {
      const dt = begin(f.now); if (!dt) return; yaw ??= f.h; yaw += Math.atan2(Math.sin(f.h - yaw), Math.cos(f.h - yaw)) * (calm ? 1 : Math.min(1, dt * 3.6)); up += ((f.above ? 1 : 0) - up) * (calm ? 1 : Math.min(1, dt * 4)); const e = ease(up), narrow = pen.narrow, back = (1 - e) * (6.4 + narrow * 1.8) + e * (6 + narrow), tall = (1 - e) * (2.9 + narrow * 0.8) + e * (17 + narrow * 6), ahead = (1 - e) * 3.8 + e * 2;
      const lane = spots.lane; if (lane) spin = (spin - (f.v / lane.R) * dt) % (Math.PI * 2); shot([f.x - Math.cos(yaw) * back, tall, f.z - Math.sin(yaw) * back], [f.x + Math.cos(yaw) * ahead, 0.7, f.z + Math.sin(yaw) * ahead], 50, f.now, [...parked(), { shell: lane, x: f.x, z: f.z, y: 0.05, h: f.h, steer: f.steer, spin, lean: calm ? 0 : clamp(-f.steer * f.v * 0.014, -0.05, 0.05) }]);
    },
    drag(x, y) { turned = clamp(turned - x, -60, 60); dip = clamp(dip + y, -14, 34); dirty = true; }, zoom(k) { zoom = clamp(zoom * k, 0.8, 4); dirty = true; }, home() { zoom = 1; turned = dip = 0; dirty = true; },
    get ready() { return pen.ready; }, get ratio() { return pen.ratio; }, get lost() { return false; },
    dispose() { gone = true; },
  };
}
