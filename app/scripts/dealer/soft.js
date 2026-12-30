// The dealer for a browser whose graphics card will not help. The same ground, bay, cars and cameras as in live.js. The faces are painted dot by dot, with a note of how near
// each dot is, so nothing shows through anything else. The sky, the signs and the cars come from scripts/cars/pen.js.
import { bake as baked, createDots, turnedBy } from "../cars/dots.js";
import { card, createPen } from "../cars/pen.js";
import { arms, mechanic, site, SITE, wrench } from "./parts.js";
import { VIEWS, viewFrom } from "./views.js";

const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = (t) => t * t * (3 - 2 * t), SUN = (() => { const l = Math.hypot(26, 40, 30); return [26 / l, 40 / l, 30 / l]; })();
const bake = (bag) => baked(bag, { sun: SUN, warm: [1, 0.87, 0.64], sky: [0.82, 0.9, 1], land: [0.58, 0.58, 0.39] });
/** Takes and gives the same as createDealer in live.js.
 * @param {HTMLCanvasElement} canvas
 * @param {Parameters<typeof import("./live.js")["createDealer"]>[1] & { makeShell: typeof import("../cars/shell.js")["makeShell"]; folder: string }} o
 * @returns {ReturnType<typeof import("./live.js")["createDealer"]>} */
export function createDealerSoft(canvas, { dealer, track, picture, words, calm = false, makeShell, folder }) {
  const pen = createPen(canvas, { picture, fov: 50, tall: 0.23, pale: 1, land: "#86d45a", steady: true }), { g } = pen, world = bake(site({ ...dealer, track })), lift = bake(arms()), man = bake(mechanic(dealer.color)), tool = bake(wrench(dealer.color));
  const signs = [[words.bay, SITE.signs.bay], [words.gate, SITE.signs.gate]].slice(dealer.id === "fair" ? 1 : 0).map(([text, [x, y, z, w, h]]) => ({ img: card(text, "#0b3a73", "#ffd23f", Math.round((86 * w) / h)), at: [x, z + h / 2, y + 0.2], q: [[x - w / 2, z, y + 0.2], [x + w / 2, z, y + 0.2], [x + w / 2, z + h, y + 0.2], [x - w / 2, z + h, y + 0.2]] }));
  /** The most dots the ground is painted with. It never goes down by itself. */
  const MOST = 650000, film = createDots({ haze: [154, 220, 255], mist: [90, 260] }), { faces } = film;
  const spots = { bay: null, lane: null }, wants = { bay: null, lane: null }; let gone = false, dirty = true, frames = 0, spin = 0, yaw = null, up = 0, high = 0, busy = -1e9, now = 0, moved = -1e9, last = 0, pose = { ...VIEWS.home }, to = { ...VIEWS.home }, zoom = 1, turned = 0, dip = 0;
  const swap = (k, car) => { if (wants[k] === car) return; wants[k] = car; if (!car) { spots[k] = null; dirty = true; return; } makeShell({ ...car, look: { lift: 0, ...car.look } }, folder).then((s) => { if (!gone && wants[k] === car) { spots[k] = s; dirty = true; } }).catch(() => {}); };

  /** The whole picture: sky, ground, everybody who works, signs and cars. */
  const shot = (at, look, fov, t, cars) => {
    pen.aim(at, look, fov); const W = canvas.width, H = canvas.height, cam = film.start(W, H, MOST, at, look, fov);
    faces(cam, world); const on = t - busy < 2600, [lx, ly] = SITE.lift, mx = lx + (on ? 1.1 : 2.9), mz = ly + (on ? 1.9 : 2.6), my = 0.1 + (calm || !on ? 0 : Math.abs(Math.sin(t / 140)) * 0.05), way = on ? Math.PI + 0.5 : 0.25, swing = calm ? -0.5 : on ? -0.9 + Math.sin(t / 70) * 0.5 : -0.35 + Math.sin(t / 600) * 0.12;
    if (dealer.id !== "fair") { faces(cam, lift, (x, y, z, v) => { v[0] = x + lx; v[1] = y + 0.1 + high; v[2] = z + ly; }); faces(cam, man, turnedBy(mx, my, mz, way)); faces(cam, tool, turnedBy(mx, my, mz, way, swing, 0.27, 0.95)); } film.show(g, W, H);
    for (const s of signs) if (at[2] > s.at[2] + 0.5 && !film.hidden(pen, s.at, W, H)) pen.paste(s.img, s.q.map((q) => pen.see(...q)), 10);
    const behind = { near: film.near, w: film.w, h: film.h }; for (const c of cars.filter((c) => c.shell).sort((m, n) => Math.hypot(n.x - at[0], n.z - at[2]) - Math.hypot(m.x - at[0], m.z - at[2]))) { const far = Math.hypot(c.x - at[0], c.z - at[2]); if (pen.shows(c.x, c.z, 3)) pen.drive({ ...c, up: c.y, behind }, far); }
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
