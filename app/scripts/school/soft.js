// The training ground of the driving school for a browser whose graphics card will not help. The same lesson as in live.js,
// seen by the same camera, but painted on a plain canvas by scripts/cars/pen.js.
import { card, createPen } from "../cars/pen.js";
import { layout, parked, rad, round } from "./plan.js";

/** A round sign on see-through paper. */
const disc = (draw) => { const c = document.createElement("canvas"); c.width = c.height = 256; draw(c.getContext("2d"), 256); return c; };
const arrow = [[-0.3, -0.34], [0, -0.34], [0.34, 0], [0, 0.34], [-0.3, 0.34], [0.02, 0]], big = [[0.45, 0], [-0.02, 0.42], [-0.02, 0.14], [-0.45, 0.14], [-0.45, -0.14], [-0.02, -0.14], [-0.02, -0.42]];

/** Takes and gives the same as createSchool in live.js.
 * @param {HTMLCanvasElement} canvas
 * @param {Parameters<typeof import("./live.js")["createSchool"]>[1] & { makeShell: typeof import("../cars/shell.js")["makeShell"]; folder: string }} o
 * @returns {Promise<ReturnType<typeof import("./live.js")["createSchool"]>>} */
export async function createSoft(canvas, { lesson, poses, picture, school, learner, guide, car, calm = false, makeShell, folder }) {
  const mine = await makeShell(car, folder), crew = {}; for (const s of lesson.solids) if (s.car !== undefined) crew[s.car] ??= await makeShell({ look: { model: parked[s.car][0], paint: parked[s.car][1], lift: 0 } }, folder);
  const { x0, x1, z0, z1, cx, cz, road, trunks, crowns, tires, bits } = layout(lesson, poses), pen = createPen(canvas, { picture, fov: 48, tall: 0.23, pale: 1, land: "#8fdc68" }), { see, shows, fill, ground, box, ball, paste, tube, mark, slab, needle, tree, put } = pen;
  const plate = { img: card(learner, "#ffd23f", "#0b3a73", 330), half: 0.56, dark: "#ffc21a", light: "#ffe07a" }, name = card(school, "#0b4c9e", "#ffd23f", 560), stop = disc(round("STOP", "#d92b20", "#ffffff", "#ffffff", 8)), forty = disc(round("40", "#ffffff", "#1767c4", "#1767c4"));
  const trees = trunks.map((t, i) => [t, crowns[i * 2], crowns[i * 2 + 1]]), rows = road.filter((_, i) => i % 5 === 0 || i === road.length - 1), others = lesson.solids.filter((s) => s.car !== undefined), dots = guide ? poses.filter((_, i) => i % 14 === 7) : [], away = { x: 0, z: 0 };
  const lane = (wide, color) => { for (let i = 1; i < rows.length; i++) { const a = rows[i - 1], b = rows[i]; if (!shows(b.x, b.z, 5, 0)) continue; const at = (q, s) => see(q.x - Math.sin(q.h) * wide * s, 0, q.z + Math.cos(q.h) * wide * s); fill([at(a, -0.5), at(b, -0.5), at(b, 0.5), at(a, 0.5)], color, 0.8); } };

  // The school itself: a yellow building with a blue roof, past the end of the ground.
  const hx = x1 + 9, home = (far) => {
    box([hx, 2.6, cz, 6, 5.2, 18, "#ffd36b"], far); box([hx, 0.35, cz, 6.2, 0.7, 18.2, "#ff8a3d"], far); box([hx, 5.35, cz, 6.8, 0.5, 18.8, "#1767c4"], far); if (away.x > hx - 3) return;
    for (const z of [-7.2, -4.4, 4.4, 7.2]) for (const [y, h] of [[1.7, 1.3], [4.1, 1]]) { box([hx - 3.05, y, cz + z, 0.12, h, 1.7, "#a9e2fb"], far); box([hx - 3.12, y + h * 0.27, cz + z, 0.02, h * 0.42, 1.7, "#d9f4ff"], far); }
    box([hx - 3.05, 1.5, cz, 0.2, 3, 2.8, "#ffffff"], far); box([hx - 3.16, 1.45, cz, 0.1, 2.7, 2.3, "#a9e2fb"], far); box([hx - 3.8, 3.2, cz, 1.8, 0.2, 3.8, "#e8443a"], far); box([hx - 2.95, 6.7, cz, 0.2, 2.2, 13.3, "#0b3a73"], far); paste(name, [see(hx - 3.1, 5.7, cz - 6.5), see(hx - 3.1, 5.7, cz + 6.5), see(hx - 3.1, 7.7, cz + 6.5), see(hx - 3.1, 7.7, cz - 6.5)], 0);
    tube([hx - 4.5, 0, cz + 8.4], 0.08, [hx - 4.5, 8, cz + 8.4], 0.08, "#dfe7ee", far); box([hx - 4.5, 7.6, cz + 7.5, 0.05, 0.45, 1.7, "#e8352b"], far); box([hx - 4.5, 7.15, cz + 7.5, 0.05, 0.45, 1.7, "#ffffff"], far); };
  const wall = (b, far) => { box(b, far); if (b[4] === 1.5) box([b[0], 1.56, b[2], b[3] + 0.1, 0.12, b[5] + 0.1, "#ffffff"], far); };

  // The cones. One that was hit flies off and lies there.
  const cones = lesson.cones.map(([x, z]) => ({ x, z, y: 0, vx: 0, vz: 0, t: -1, lean: 0, way: 0 })), stand = () => cones.forEach((c, i) => { [c.x, c.z] = lesson.cones[i]; c.t = -1; c.y = c.lean = 0; });
  const cone = (c, far) => { const lx = Math.sin(c.lean) * Math.cos(c.way), lz = Math.sin(c.lean) * Math.sin(c.way), ly = Math.cos(c.lean), at = (h) => [c.x + lx * h, c.y + ly * h, c.z + lz * h]; mark(c.x + lx * 0.3, c.z + lz * 0.3, 0, Array.from({ length: 10 }, (_, i) => [Math.cos(i * 0.628) * 0.3, Math.sin(i * 0.628) * 0.3]), "#10202e", 0.2); const parts = [() => tube(at(0), 0.24, at(0.06), 0.24, "#d9480f", far), () => tube(at(0.06), 0.165, at(0.26), 0.122, "#ff6a1a", far), () => tube(at(0.26), 0.122, at(0.43), 0.085, "#ffffff", far), () => tube(at(0.43), 0.085, at(0.63), 0.04, "#ff6a1a", far)]; if (c.lean > 0.8 && lx * (away.x - c.x) + lz * (away.z - c.z) < 0) parts.reverse(); for (const p of parts) p(); };

  // What has to be done: x is the way you drive and z is to your right.
  const goals = lesson.steps.map((s) => { const h = rad(s.h), c = Math.cos(h), n = Math.sin(h); return { s, h, at: (a, b) => [s.at[0] + a * c - b * n, s.at[1] + a * n + b * c], side: Math.abs(n) > 0.5, high: { gate: 1.7, box: 2.3, light: 3 }[s.kind] ?? 2.2 }; });
  const paintGoal = ({ s, h }, glow) => { const [x, z] = s.at, on = (a, b, l, w, color, alpha) => mark(x, z, h, slab(a, b, l, w), color, alpha);
    if (s.kind === "gate") return on(0, 0, 0.28, s.w - 0.4, "#3ddc6a", Math.min(1, glow * 1.4)); if (s.kind === "box") { on(0, 0, s.l, s.w, "#3ddc6a", glow); for (const k of [-1, 1]) { on(0, (k * s.w) / 2, s.l + 0.12, 0.12, "#ffd23f"); if (!s.nose || k > 0) on((k * s.l) / 2, 0, 0.12, s.w, "#ffd23f"); } if (s.nose) mark(x, z, h, big, "#ffffff"); return; }
    on(0, 0, 0.4, s.w - 0.4, s.kind === "brake" ? "#ffc21a" : "#ffffff"); if (s.kind === "light") for (let k = -3; k <= 3; k++) on(1.7, (k * s.w) / 7.6, 1.6, 0.36, "#ffffff"); };
  /** A sign on a pole, or a traffic light. The front looks at whoever comes. */
  const post = (q, k, green, far) => { const { s, at, side } = q, b = k * (s.w / 2 + 0.5), lit = s.kind === "light", [x, z] = at(lit ? 3.4 : s.kind === "stop" ? 0.36 : 0.06, b), a = at(0, b), front = (away.x - x) * (a[0] - x) + (away.z - z) * (a[1] - z) > 0;
    if (lit) { tube([x, 0, z], 0.08, [x, 1.3, z], 0.08, "#3a4653", far); box([x, 2.2, z, side ? 0.8 : 0.36, 1.95, side ? 0.36 : 0.8, "#ffc21a"], far); if (!front) return; const [m, n] = at(3.18, b), [u, v] = at(3.12, b); box([m, 2.2, n, side ? 0.62 : 0.06, 1.75, side ? 0.06 : 0.62, "#20303f"], far); ["#ff3b2f", "#ffc021", "#3dff6a"].forEach((c, j) => ball(u, 2.72 - j * 0.52, v, 0.2, 0.2, j === (green ? 2 : 0) ? c : "#38424d", 0)); return; }
    const y = s.kind === "stop" ? 2.2 : 1.9, r = s.kind === "stop" ? 0.575 : 0.5, img = s.kind === "stop" ? stop : forty, [m, n] = at(s.kind === "stop" ? 0.28 : -0.02, b), dx = (at(0, 1)[0] - s.at[0]) * r, dz = (at(0, 1)[1] - s.at[1]) * r, pole = () => tube([x, 0, z], 0.06, [x, y, z], 0.06, "#dfe7ee", far); if (front) { pole(); paste(img, [see(m - dx, y - r, n - dz), see(m + dx, y - r, n + dz), see(m + dx, y + r, n + dz), see(m - dx, y + r, n - dz)], 0); } else { tube([m, y, n], r * 0.94, [x, y, z], r * 0.94, "#aab6c2", far); pole(); } };

  let gone = false, yaw = null, high = lesson.above ? 1 : 0, spin = 0, count = 0;
  return {
    draw(f) {
      const now = f.now, dt = gone ? 0 : pen.start(now); if (!dt) return; const { narrow } = pen, c = Math.cos(f.h), s = Math.sin(f.h), beat = calm ? 0.5 : 0.5 + 0.5 * Math.sin(now / 260);
      if (!f.down.length && cones.some((q) => q.t >= 0)) stand();
      for (const i of f.down) if (cones[i].t < 0) { const q = cones[i], back = Math.sign(f.v || 1), side = Math.sign(-(q.x - f.x) * s + (q.z - f.z) * c) || 1, go = 1.5 + Math.abs(f.v) * 0.45; q.t = 0; q.vx = c * back * go - s * side * 1.2; q.vz = s * back * go + c * side * 1.2; q.way = Math.atan2(q.vz, q.vx); }
      for (const q of cones) { if (q.t < 0 || q.t > 0.75) continue; q.t += dt; const k = Math.min(1, q.t / 0.6); q.x += q.vx * dt * (1 - k); q.z += q.vz * dt * (1 - k); q.y = calm ? 0.16 * k : Math.sin(k * Math.PI) * 0.35 + 0.16 * k; q.lean = k * (Math.PI / 2 + 0.12); }
      yaw ??= f.h; const turn = Math.atan2(Math.sin(f.h - yaw), Math.cos(f.h - yaw)); yaw += turn * (calm ? 1 : Math.min(1, dt * 3.2)); high += ((f.above ? 1 : 0) - high) * (calm ? 1 : Math.min(1, dt * 4)); const swing = calm ? 0 : Math.min(1, f.over / 1.6), e = swing * swing * (3 - 2 * swing), look = yaw + e * 2.3, near = (1 - high) * (6 + narrow * 1.8) + high * (5.2 + narrow * 1.5), up = (1 - high) * (3.3 + narrow * 0.8) + high * (10.5 + narrow * 3.5), ahead = ((1 - high) * 2.8 + high * 1.2) * (1 - e), cs = Math.cos(look), sn = Math.sin(look);
      away.x = f.x - cs * near; away.z = f.z - sn * near; pen.aim([away.x, up * (1 - e * 0.45), away.z], [f.x + cs * ahead, 0.4 + e * 0.3, f.z + sn * ahead]);
      pen.haze(); ground([cx, 0, cz, x1 - x0 + 0.8, 0, z1 - z0 + 0.8], "#e9edf1"); ground([cx, 0, cz, x1 - x0, 0, z1 - z0], "#7d8894"); if (lesson.road) { lane(lesson.road + 0.3, "#ffffff"); lane(lesson.road, "#5d6773"); }
      goals.forEach((q, i) => { if (shows(q.s.at[0], q.s.at[1], 5, 0)) paintGoal(q, i === f.step ? 0.25 + beat * 0.4 : i < f.step ? 0.08 : 0.16); }); for (const p of dots) if (shows(p.x, p.z, 1, 0)) mark(p.x, p.z, p.h + (p.back ? Math.PI : 0), arrow, p.back ? "#ff9a2e" : "#8fdcff", 0.8);

      put(hx, cz, 12, home, 4, 3); for (const t of trees) put(t[0][0], t[0][2], 2, (d) => tree(t, d)); for (const [x, , z, r, h, , color] of tires) put(x, z, 1, (d) => d < 70 && tube([x, 0, z], r, [x, h, z], r, color, d), 0, 0.2); for (const b of bits) put(b[0], b[2], 1.5, (d) => wall(b, d), 0, 0.5); for (const q of cones) put(q.x, q.z, 1, (d) => d < 75 && cone(q, d), 0, 0.3);
      goals.forEach((q, i) => { if (q.s.kind === "gate" || q.s.kind === "box") return; for (const k of [-1, 1]) { const [x, z] = q.at(q.s.kind === "light" ? 3.4 : 0.1, k * (q.s.w / 2 + 0.5)); put(x, z, 2, (d) => post(q, k, f.step > i || (f.step === i && f.clear), d)); } });
      for (const o of others) put(o.at[0], o.at[1], 3, (d) => pen.drive({ x: o.at[0], z: o.at[1], h: rad(o.h ?? 0), shell: crew[o.car] }, d), 0, 0.5);
      const goal = goals[f.step]; if (goal && !f.over && Math.hypot(goal.s.at[0] - f.x, goal.s.at[1] - f.z) > 5) put(goal.s.at[0], goal.s.at[1], 3, () => needle(goal.s.at[0], goal.high + 0.6 + beat * 0.25, goal.s.at[1], now / 700), 0, 2);
      spin -= (f.v / mine.R) * dt; put(f.x, f.z, 3, () => pen.drive({ x: f.x, z: f.z, h: f.h, steer: f.steer, lean: calm ? 0 : Math.max(-0.05, Math.min(0.05, -f.steer * f.v * 0.016)), shell: mine, spin, sign: plate }, 0), 0, 0.5); count = pen.finish();
    },
    home() { yaw = null; stand(); },
    get load() { return count; }, get ready() { return pen.ready; }, get ratio() { return pen.ratio; }, get lost() { return false; }, dispose() { gone = true; },
  };
}
