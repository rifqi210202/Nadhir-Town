// The motor show for a browser whose graphics card will not help. The same hall, booths, people and cars as in live.js, painted dot by dot, see scripts/cars/dots.js.
import { bake as baked, createDots, turnedBy } from "../cars/dots.js";
import { createPen } from "../cars/pen.js";
import { ARM, booth, CARS, figure, hall, moment, PEOPLE, people, SIGN, spotOf } from "./parts.js";
import { nameplate, poseOf, spinAt, viewFrom } from "./views.js";

const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), SUN = (() => { const v = [12, 30, 19], l = Math.hypot(...v); return v.map((x) => x / l); })();
const bake = (bag) => baked(bag, { sun: SUN, warm: [1, 0.9, 0.73], sky: [1, 1, 1], land: [0.65, 0.71, 0.79], high: 2, all: 2 });
/** Takes and gives the same as createFair in live.js.
 * @param {HTMLCanvasElement} canvas
 * @param {Parameters<typeof import("./live.js")["createFair"]>[1] & { picture: string }} o
 * @returns {ReturnType<typeof import("./live.js")["createFair"]>} */
export function createFairSoft(canvas, { booths, paints, makeShell, folder, picture, calm = false }) {
  const n = booths.length, pen = createPen(canvas, { picture, fov: 40, tall: 0.23, pale: 0, land: "#dfe8ef", steady: true }), { g } = pen, film = createDots({ haze: [220, 236, 246], mist: [45, 150] }), { faces } = film, MOST = 650000, floor = bake(hall(n)), made = new Map(), tints = new Map();
  const stand = (i) => { if (!made.has(i)) { const plate = document.createElement("canvas"); plate.width = 768; plate.height = 128; nameplate(booths[i])(plate.getContext("2d"), 768, 128); made.set(i, { bag: bake(booth(booths[i])), plate }); } return made.get(i); };
  // A person is painted in the color of the clothes, so every pair of a kind and a color is made once.
  const shapes = Array.from({ length: PEOPLE }, (_, v) => { const f = figure(v); return { body: bake(f.body), arm: bake(f.arm), dress: bake(f.dress) }; }), crowd = people(booths);
  const dressed = (v, color) => { const key = `${v}${color}`; if (!tints.has(key)) { const { dress: d } = shapes[v], c = [1, 3, 5].map((k) => parseInt(color.slice(k, k + 2), 16) / 255), q = new Uint8Array(d.color.length); for (let i = 0; i < q.length; i++) q[i] = d.color[i] * c[i % 3]; tints.set(key, { ...d, color: q }); } return tints.get(key); };
  const shells = new Map(); let busy = false, gone = false, dirty = true, frames = 0, now = 0, last = 0, took = 0, want = { at: -1, cars: [], heroes: [] }, pose = { ...poseOf(-1, n) }, to = pose, zoom = 1, turned = 0, dip = 0, moved = -1e9, seen = [];
  const place = (i, k) => { const { x, y } = spotOf(i, n), c = CARS[k]; return { x: x + c.x, up: c.z, z: y + c.y, h: c.h + (k ? 0 : spinAt(now, calm)) }; };
  /** The cars that belong in this picture: all three in front of you, and the one on the stage of the booths near it. */
  const cars = () => { const out = want.cars.map((model, k) => ({ model, ...place(want.at, k) })), here = want.at < 0 ? { x: 0, y: (n / 14) * 13.4 } : spotOf(want.at, n); want.heroes.forEach((l, i) => { if (i === want.at) return; const s = spotOf(i, n); if (seen.includes(i) && Math.hypot(s.x - here.x, s.y - here.y) < (want.at < 0 ? 34 : 24)) out.push({ model: l[0], ...place(i, 0) }); }); return out; };
  const build = (list) => { if (busy) return; const next = list.find((c) => !shells.has(c.model)); if (!next) return; busy = true; const model = next.model; shells.set(model, null); makeShell({ look: { model, paint: paints[model], lift: 0 } }, folder).then((s) => { busy = false; if (gone) return; shells.set(model, s); dirty = true; if (shells.size > 60) for (const k of shells.keys()) if (!cars().some((c) => c.model === k)) { shells.delete(k); break; } }).catch(() => { busy = false; }); };
  return {
    set({ at, cars: list, heroes }) { if (at !== want.at) { to = poseOf(at, n); zoom = 1; turned = dip = 0; moved = now; if (calm || !frames) pose = { ...to }; } want = { at, cars: at < 0 ? [] : list.slice(0, 3), heroes }; dirty = true; },
    look(t) {
      const size = canvas.width !== Math.round(canvas.clientWidth * pen.ratio) || canvas.height !== Math.round(canvas.clientHeight * pen.ratio), still = t - moved > 1400;
      // People and the stage move while the picture is cheap to make. Otherwise only when something changed.
      if (!dirty && still && !size && (calm || want.at < 0 || took > 140 || t - last < Math.max(90, took * 3))) return; const begun = performance.now(), dt = pen.start(t); if (!dt || gone) return; dirty = false; now = last = t; const e = calm ? 1 : Math.min(1, dt * 3.4); for (const k of ["x", "y", "z", "yaw", "tilt", "wide"]) pose[k] += (to[k] - pose[k]) * e;
      const W = canvas.width, H = canvas.height, v = viewFrom(pose, W / H, turned, dip, zoom); pen.aim(v.at, v.to, v.fov); const cam = film.start(W, H, MOST, v.at, v.to, v.fov), deep = v.at[2] - 3, far = want.at < 0 ? 95 : 48; faces(cam, floor);
      seen = booths.map((_, i) => i).filter((i) => { const { x, y } = spotOf(i, n); return y < deep && Math.hypot(x - v.at[0], y - v.at[2]) < far && pen.shows(x, y, 7, 2); });
      for (const i of seen) { const { x, y } = spotOf(i, n), p = stand(i).bag; faces(cam, p, (a, b, c, o) => { o[0] = a + x; o[1] = b; o[2] = c + y; }); }
      for (const p of crowd) { if (!seen.includes(p.booth) || p.y > deep + 2.4 || !pen.shows(p.x, p.y, 1)) continue; const m = moment(p, t, calm), s = shapes[p.v], at = turnedBy(m.x, m.z, m.y, -m.turn); faces(cam, dressed(p.v, p.color), at); faces(cam, s.body, at); const c = Math.cos(m.side), q = Math.sin(m.side), lc = Math.cos(-m.lift), ls = Math.sin(-m.lift); faces(cam, s.arm, (a, b, d, o) => { const X = a * c - b * q, Y = a * q + b * c; at(X + ARM[0], Y * lc - d * ls + ARM[2], Y * ls + d * lc, o); }); }
      film.show(g, W, H); for (const i of seen) { const { x, y } = spotOf(i, n), z = y + SIGN.y, a = SIGN.w / 2; if (v.at[2] > z && !film.hidden(pen, [x, SIGN.z + SIGN.h / 2, z + 0.02], W, H)) pen.paste(stand(i).plate, [[x - a, SIGN.z], [x + a, SIGN.z], [x + a, SIGN.z + SIGN.h], [x - a, SIGN.z + SIGN.h]].map(([p, q]) => pen.see(p, q, z)), 10); }
      const list = cars(), behind = { near: film.near, w: film.w, h: film.h }; build(list); for (const c of list.map((c) => ({ ...c, shell: shells.get(c.model), far: Math.hypot(c.x - v.at[0], c.z - v.at[2]) })).filter((c) => c.shell && c.z < deep + 1 && pen.shows(c.x, c.z, 3)).sort((a, b) => b.far - a.far)) pen.drive({ ...c, behind }, c.far);
      frames++; took = took ? took * 0.8 + (performance.now() - begun) * 0.2 : performance.now() - begun; canvas.dataset.frames = String(frames); canvas.dataset.near = want.cars.length && want.cars.every((m) => shells.get(m)) ? want.cars.join() : ""; canvas.dataset.far = String([...shells.values()].filter(Boolean).length);
    },
    hit(px, py) { let best = -1, near = 0.16; const W = canvas.width, H = canvas.height; for (const i of seen) { const { x, y } = spotOf(i, n), p = pen.see(x, 1.6, y); if (p[2] < 1) continue; const d = Math.hypot((pen.sx(p) / W - px) * (W / H), pen.sy(p) / H - py); if (d < near) { near = d; best = i; } } return best; },
    drag(x, y) { turned = clamp(turned - x, -48, 48); dip = clamp(dip + y, -8, 34); dirty = true; }, zoom(k) { zoom = clamp(zoom * k, 0.8, 3.4); dirty = true; },
    get ratio() { return pen.ratio; }, get lost() { return false; }, dispose() { gone = true; },
  };
}
