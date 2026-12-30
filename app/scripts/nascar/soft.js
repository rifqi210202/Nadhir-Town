// The stock car race for a browser whose graphics card will not help. The same track, cars and cameras as in live.js, painted dot by dot.
import { bake as baked, createDots, turnedBy } from "../cars/dots.js";
import { card, createPen } from "../cars/pen.js";
import { mechanic } from "../dealer/parts.js";
import { isF1 } from "../f1/car.js";
import { cameras as stockCameras, crewAt, f1Cameras, f1CrewAt } from "./cameras.js";
import { stockSheet } from "./livery.js";
import { carAt, poseAt, SIZE, site, tones } from "./plan.js";

const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), SUN = (() => { const l = Math.hypot(26, 40, 30); return [26 / l, 40 / l, 30 / l]; })(), rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
/** Takes and gives the same as createNascar in live.js.
 * @param {HTMLCanvasElement} canvas
 * @param {Parameters<typeof import("./live.js")["createNascar"]>[1] & { makeShell: typeof import("../cars/shell.js")["makeShell"]; folder: string }} o */
export async function createNascarSoft(canvas, { loop, models, paints, picture, name, calm = false, makeShell, folder }) {
  const gp = isF1(models[0]), cameras = gp ? f1Cameras : stockCameras, spots = gp ? f1CrewAt : crewAt, tone = tones[loop.track.look], pen = createPen(canvas, { picture, fov: 52, tall: 0.2, pale: tone.night ? 0.12 : 0.5, land: tone.land, steady: true }), { g } = pen, lit = (hex) => rgb(hex).map((v) => (v / 255) ** 2.2), bake = (bag) => baked(bag, { sun: SUN, warm: lit(tone.sun), sky: [1, 1, 1], land: lit(tone.land), high: tone.power, all: tone.soft });
  const world = site(loop, paints).map((p) => ({ ...p, faces: bake(p.bag) })), man = bake(mechanic(paints[0])), film = createDots({ haze: rgb(tone.haze), mist: [110, 300] }), board = card(name.toUpperCase(), "#0b3a73", "#ffd23f", 700);
  const shells = await Promise.all(models.map((model, i) => makeShell({ look: { model, paint: paints[i], lift: 0 }, skin: gp ? null : stockSheet(model), driven: true, small: i > 0 }, folder)));
  let gone = false, frames = 0, yaw = null, tall = null, last = 0, shown = 0; const spins = models.map((_, i) => i), sky = (alpha) => { const [r, q, b] = rgb(tone.sky), [R, Q, B] = rgb(tone.haze), l = g.createLinearGradient(0, 0, 0, canvas.height * 0.5); l.addColorStop(0, `rgba(${r},${q},${b},${alpha})`); l.addColorStop(1, `rgba(${R},${Q},${B},${alpha * 0.35})`); g.fillStyle = l; g.fillRect(0, 0, canvas.width, canvas.height * 0.62); };
  return {
    /** @param {{ now: number; race: import("../../src/game/nascar-sim.ts").Race; view?: number }} f */
    draw({ now, race, view = 0 }) {
      if (gone) return; const dt = pen.start(now); if (!dt) return; last = now; const W = canvas.width, H = canvas.height, places = models.map((_, i) => carAt(loop, race, i)), me = race.cars[0], p = places[0], v = cameras[view], inPit = me.pit === 2, narrow = pen.narrow;
      yaw ??= p.h; yaw += Math.atan2(Math.sin(p.h - yaw), Math.cos(p.h - yaw)) * (calm || v.near < 0 || v.own ? 1 : Math.min(1, dt * 5.5)); tall ??= p.y; tall += (p.y - tall) * Math.min(1, dt * 8); const back = v.near < 0 || v.own ? v.near : v.near + narrow * 2.2, up = v.tall + (v.near < 0 || v.own ? 0 : narrow * 1.1), ahead = inPit ? 0.5 : v.ahead, fov = v.fov + narrow * 8;
      const at = [p.x - Math.cos(yaw) * back + (inPit ? 2.4 : 0), tall + up, p.z - Math.sin(yaw) * back + (inPit ? 4 : 0)], look = [p.x + Math.cos(yaw) * ahead, tall + v.look, p.z + Math.sin(yaw) * ahead]; pen.aim(at, look, fov); sky(0.8);
      // The land is painted with up to so many dots, and only the pieces that can be seen.
      const cam = film.start(W, H, 420000, at, look, fov), wide = Math.atan((W / H) * Math.tan((fov * Math.PI) / 360)) + 0.12; for (const q of world) { const x = q.x - at[0], z = q.z - at[2], d = Math.hypot(x, z); if (d > q.r) { if (d - q.r > 290) continue; const off = Math.abs(Math.atan2(cam.r[0] * x + cam.r[2] * z, (cam.f[0] * x + cam.f[2] * z) / Math.hypot(cam.f[0], cam.f[2]))); if (off - Math.asin(Math.min(1, q.r / d)) > wide) continue; } film.faces(cam, q.faces); }
      if (inPit) spots.forEach((a, i) => film.faces(cam, man, turnedBy(p.x + Math.cos(p.h) * a[0] - Math.sin(p.h) * a[1], p.y + (calm ? 0 : Math.abs(Math.sin(now / 130 + i)) * 0.07), p.z + Math.sin(p.h) * a[0] + Math.cos(p.h) * a[1], -p.h + (a[1] > 0 ? Math.PI : 0)))); film.show(g, W, H);
      const q = poseAt(loop, 0, 0), side = Math.sign(at[0] - q.x) || 1, x = q.x + side * 0.42, half = 5.5, spot = [x, 6.55, q.z], deep = (at[0] - x) * cam.f[0] + (at[2] - q.z) * cam.f[2]; if (deep < -6 && deep > -200 && !film.hidden(pen, spot, W, H)) pen.paste(board, [[x, 5.88, q.z + side * half], [x, 5.88, q.z - side * half], [x, 7.22, q.z - side * half], [x, 7.22, q.z + side * half]].map((k) => pen.see(...k)), 10);
      const behind = { near: film.near, w: film.w, h: film.h }; shown = 0; const order = models.map((_, i) => ({ i, d: Math.hypot(places[i].x - at[0], places[i].z - at[2]) })).sort((a, b) => b.d - a.d);
      for (const { i, d } of order) { const c = places[i], r = race.cars[i]; spins[i] = (spins[i] - (r.v / (shells[i].R * SIZE)) * dt) % (Math.PI * 2); if (d > 220 || (v.near < 0 && !i) || (i && (d < Math.max(back, 3.4) - 2.4 || (inPit && !r.pit && d < 9))) || !pen.shows(c.x, c.z, 3)) continue; shown++; pen.drive({ shell: shells[i], x: c.x, z: c.z, h: c.h, floor: c.y + 0.03, up: c.up, steer: c.steer, spin: spins[i], lean: -c.lean, behind }, d); if (!calm && r.limp) for (let k = 0; k < 4; k++) { const t = (now / 900 + k / 4) % 1; pen.ball(c.x - Math.cos(c.h) * (1.4 + t * 2), c.y + 0.9 + t * 1.6, c.z - Math.sin(c.h) * (1.4 + t * 2), 0.3 + t * 0.5, 0.3 + t * 0.5, "#6b7077", 1); } }
      canvas.dataset.frames = String(++frames); canvas.dataset.cars = String(shown);
    },
    get ready() { return pen.ready; }, get ratio() { return pen.ratio; }, get lost() { return false; }, get faces() { return world.reduce((n, p) => n + p.faces.n, 0); },
    dispose() { gone = true; },
  };
}
