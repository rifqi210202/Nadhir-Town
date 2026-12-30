// The team garage for a browser whose graphics card will not help: the same room, cups and cars as in hall-live.js, painted dot by dot.
import { bake as baked, createDots } from "../cars/dots.js";
import { card, createPen } from "../cars/pen.js";
import { viewFrom } from "../dealer/views.js";
import { board, closeTo, cup, laid, paintOf, plateOf, room, spotOf, VIEWS } from "./hall.js";
import { stockSheet } from "./livery.js";
import { isF1 } from "../f1/car.js";

const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), SUN = (() => { const l = Math.hypot(4, 13, 14); return [4 / l, 13 / l, 14 / l]; })(), bake = (bag, high = 2.1) => baked(bag, { sun: SUN, warm: [1, 0.9, 0.72], sky: [1, 1, 1], land: [0.62, 0.5, 0.36], high, all: 1.85 });
/** Takes and gives the same as createHall in hall-live.js.
 * @param {HTMLCanvasElement} canvas @param {{ color: string; name: string; calm?: boolean; makeShell: typeof import("../cars/shell.js")["makeShell"]; folder: string }} o
 * @returns {ReturnType<typeof import("./hall-live.js")["createHall"]>} */
export function createHallSoft(canvas, { color, name, calm = false, makeShell, folder }) {
  const pen = createPen(canvas, { picture: "", fov: 32, tall: 0.2, pale: 0, land: "#dfe9f2", steady: true }), { g } = pen, world = bake(room(color)), film = createDots({ haze: [223, 233, 242], mist: [900, 1000] }), title = card(name.toUpperCase(), "#0b3a73", "#ffd23f", 960);
  let shown = [], cars = [], given = "", parked = "", gone = false, dirty = true, frames = 0, last = 0, moved = -1e9, pose = { ...VIEWS.all }, to = { ...VIEWS.all }, zoom = 1, turned = 0, dip = 0;
  const flat = (img, x, y, z, w, h, at) => { if (at[2] > z + 0.2 && !film.hidden(pen, [x, y, z + 0.1], canvas.width, canvas.height)) pen.paste(img, [[x - w / 2, y - h / 2, z], [x + w / 2, y - h / 2, z], [x + w / 2, y + h / 2, z], [x - w / 2, y + h / 2, z]].map((q) => pen.see(...q)), 10); };
  return {
    set({ view, cars: models, cups, page = 0, words, pick = "" }) {
      const key = JSON.stringify([cups, page, cups.map(words)]); if (key !== given) { given = key; shown = laid(cups, page).map((c) => { const p = plateOf(c); return { ...c, faces: bake(cup(c), 3), plate: { ...p, img: card(words(c), "#1c2029", "#ffd23f", Math.round((86 * p.w) / p.h)) } }; }); }
      if (models.join() !== parked) { const mine = (parked = models.join()); cars = []; Promise.all(models.map((model) => makeShell({ look: { model, paint: paintOf(model), lift: 0 }, skin: isF1(model) ? null : stockSheet(model) }, folder))).then((all) => { if (gone || parked !== mine) return; cars = all.map((shell, i) => ({ shell, ...spotOf(i, all.length) })); dirty = true; }).catch(() => {}); }
      const c = shown.find((x) => x.key === pick), goal = c ? closeTo(c.at, c.big, pick) : view === "cars" && models.length === 1 ? VIEWS.car : VIEWS[view]; if (to.name !== goal.name) { to = { ...goal }; zoom = 1; turned = dip = 0; if (!frames || calm) pose = { ...to }; moved = last; } dirty = true;
    },
    look(t) {
      if (gone) return; const size = canvas.width !== Math.round(canvas.clientWidth * pen.ratio) || canvas.height !== Math.round(canvas.clientHeight * pen.ratio); if (!dirty && !size && t - moved > 1500 && last) return; const dt = pen.start(t); if (!dt) return; last = t; dirty = false;
      const k = calm ? 1 : Math.min(1, dt * 5); for (const q of ["x", "y", "z", "yaw", "tilt", "wide"]) pose[q] += (to[q] - pose[q]) * k; const W = canvas.width, H = canvas.height, v = viewFrom(pose, W / H, turned, dip, zoom); pen.aim(v.at, v.to, v.fov); g.fillStyle = "#dfe9f2"; g.fillRect(0, 0, W, H);
      const cam = film.start(W, H, 900000, v.at, v.to, v.fov); film.faces(cam, world); for (const c of shown) film.faces(cam, c.faces, (x, y, z, q) => { q[0] = x + c.at[0]; q[1] = y + c.at[2]; q[2] = z + c.at[1]; }); film.show(g, W, H);
      { const [x, y, z, w, h] = board; flat(title, x, y, z + 0.04, w, h, v.at); } for (const { plate: p } of shown) flat(p.img, p.x, p.y, p.z, p.w, p.h, v.at);
      const behind = { near: film.near, w: film.w, h: film.h }; for (const c of [...cars].sort((a, b) => Math.hypot(b.x - v.at[0], b.z - v.at[2]) - Math.hypot(a.x - v.at[0], a.z - v.at[2]))) if (pen.shows(c.x, c.z, 3)) pen.drive({ ...c, floor: 0.02, behind }, Math.min(40, Math.hypot(c.x - v.at[0], c.z - v.at[2]))); canvas.dataset.frames = String(++frames);
    },
    drag(x, y) { turned = clamp(turned - x, -50, 50); dip = clamp(dip + y, -8, 34); dirty = true; }, zoom(k) { zoom = clamp(zoom * k, 0.8, 4); dirty = true; },
    get lost() { return false; }, dispose() { gone = true; },
  };
}
