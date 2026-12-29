// The town of the online taxi for a browser whose graphics card will not help. The same streets, houses and cars as in live.js,
// seen by the same camera, but painted on a plain canvas by scripts/cars/pen.js.
import { card, createPen, lightOf, round, tone } from "../cars/pen.js";
import { layout } from "./plan.js";

const tau = Math.PI * 2, RING = round(0, 0, 1, 1, 2, 16);

/** Takes and gives the same as createTaxi in live.js.
 * @param {HTMLCanvasElement} canvas
 * @param {Parameters<typeof import("./live.js")["createTaxi"]>[1] & { makeShell: typeof import("../cars/shell.js")["makeShell"]; folder: string }} o
 * @returns {Promise<ReturnType<typeof import("./live.js")["createTaxi"]>>} */
export async function createSoft(canvas, { town, lights, places, looks, picture, roof, rider, car, calm = false, makeShell, folder }) {
  const mine = await makeShell(car, folder), crew = await Promise.all(looks.map(([model, paint]) => makeShell({ look: { model, paint, lift: 0 } }, folder)));
  const { block: B, road: R } = town, plan = layout(town), pen = createPen(canvas, { picture, fov: 50, tall: 0.24, pale: 0.75, land: "#c3d3dd" }), { g, see, deep, sx, sy, shows, fill, ground, box, part, line, ball, paste, needle, tree, put } = pen, plate = { img: card(roof, "#22b573", "#ffffff", 270), half: 0.46, dark: "#0f7a4b", light: "#2fd08a" }; let cx = 0, cz = 0;
  // Each house keeps its own roof, doors and awnings, so they are painted right after its walls.
  const near = (h, list) => list.filter((a) => Math.abs(a[0] - h[0]) < h[3] / 2 + 0.6 && Math.abs(a[2] - h[2]) < h[5] / 2 + 0.6), sideOf = (h, a) => { const x = (a[0] - h[0]) / (h[3] / 2), z = (a[2] - h[2]) / (h[5] / 2); return Math.abs(x) > Math.abs(z) ? (x < 0 ? 0 : 1) : z < 0 ? 2 : 3; };
  const houses = [...plan.small.map((h) => [h, 2]), ...plan.tall.map((h) => [h, 5])].map(([h, rows]) => { const front = [...near(h, plan.doors), ...near(h, plan.awnings)], sides = [[], [], [], []]; for (const a of front) sides[sideOf(h, a)].push(a); return { h, rows, sides, tops: near(h, plan.tops), tents: near(h, plan.pointed) }; });
  const trees = plan.trunks.map((t, i) => [t, plan.crowns[i * 2], plan.crowns[i * 2 + 1]]), lamps = plan.bulbs.map((b, i) => [plan.lamps[i * 2], b]);
  const house = ({ h, rows, sides, tops, tents }, far) => {
    box(h, far, (q, side) => { if (side === 4) return; const z = Math.min(q[0][2], q[1][2]); if (z < pen.far * 0.45) for (let r = 0; r < rows; r++) for (let i = 0; i < 4; i++) { const u = (i + 0.235) / 4, v = (rows - 1 - r + 0.22) / rows; fill(part(q, u - 0.016, v - 0.06 / rows, u + 0.149, v + 0.62 / rows), tone("#ffffff", 0.92, far)); fill(part(q, u, v, u + 0.133, v + 0.56 / rows), tone("#7cc4ea", 1, far)); if (z < 30) fill(part(q, u, v + 0.3 / rows, u + 0.133, v + 0.56 / rows), tone("#c9eeff", 1, far)); if (z < 22) fill(part(q, u + 0.058, v, u + 0.074, v + 0.56 / rows), "#fff"); }
      if (z < pen.far * 0.55) for (const a of sides[side]) box(a, far); });
    for (const t of tops) box([t[0], t[1], t[2], t[3], t[4], t[5], t[6]], far);
    // A pointed roof has four sides that meet in the middle.
    for (const [x, y, z, l, k, w, c] of tents) { const e = y - k / 2, tip = see(x, y + k / 2, z), a = [[x - l / 2, z - w / 2], [x + l / 2, z - w / 2], [x + l / 2, z + w / 2], [x - l / 2, z + w / 2]].map((p) => [p, see(p[0], e, p[1])]); const list = [[0, 1, 0, -1], [1, 2, 1, 0], [2, 3, 0, 1], [3, 0, -1, 0]].map(([i, j, nx, nz]) => ({ i, j, nx, nz, d: (cx - x) * nx + (cz - z) * nz })).sort((p, q) => p.d - q.d); for (const s of list) if (s.d > -l) fill([a[s.i][1], a[s.j][1], tip], tone(c, lightOf(s.nx * 0.4, 0.9, s.nz * 0.4), far), 0.8); } };
  const lamp = ([p, b], far) => { const c = tone("#3a4653", 1, far); line([p[0], 0, p[2]], [p[0], 3.4, p[2]], 0.055, c); line([p[0], 3.4, p[2]], [b[0], 3.4, b[2]], 0.04, c); ball(b[0], b[1], b[2], 0.18, 0.1, b[6], far); };

  const signs = places.map((p) => { const out = p.along === "x" ? [0, p.side] : [p.side, 0]; return { x: p.x + out[0] * (R + 1.1), z: p.z + out[1] * (R + 1.1), dx: p.along === "x" ? 1 : 0, dz: p.along === "x" ? 0 : 1, img: card(p.name.toUpperCase(), p.color, /^#(e8f1f8|ffc21a|7cc84a|ff9a2e|35b8e0)$/.test(p.color) ? "#0b3a73" : "#ffffff") }; });
  const board = (s, far) => { for (const k of [-1, 1]) line([s.x + s.dx * k * 2.4, 0, s.z + s.dz * k * 2.4], [s.x + s.dx * k * 2.4, 3.3, s.z + s.dz * k * 2.4], 0.07, tone("#59636e", 1, far)); box([s.x, 3, s.z, s.dx ? 5.6 : 0.16, 1.06, s.dx ? 0.16 : 5.6, "#0b3a73"], far); const k = s.dx ? Math.sign(cz - s.z) : Math.sign(cx - s.x), e = 0.1 * k, at = (a, y) => see(s.x + s.dx * a + s.dz * e, y, s.z + s.dz * a + s.dx * e); paste(s.img, [at(-2.7, 2.55), at(2.7, 2.55), at(2.7, 3.45), at(-2.7, 3.45)], far); };
  const posts = [], bars = []; for (const [c, q] of lights) for (let d = 0; d < 4; d++) { const [dx, dz] = [[1, 0], [0, 1], [-1, 0], [0, -1]][d], x = c * B, z = q * B, lx = dz, lz = -dx; posts.push({ x: x + dx * (R + 0.6) + lx * (R + 0.4), z: z + dz * (R + 0.6) + lz * (R + 0.4), dx, dz, node: [c, q], alongX: d % 2 === 0 }); for (let i = -3; i <= 3; i++) bars.push(dx ? [x - dx * (R - 0.35), 0, z + i, 1.3, 0, 0.5] : [x + i, 0, z - dz * (R - 0.35), 0.5, 0, 1.3]); bars.push(dx ? [x - dx * town.line, 0, z + lz * 1.9, 0.35, 0, 3.4] : [x + lx * 1.9, 0, z - dz * town.line, 3.4, 0, 0.35]); }
  const post = (p, far, lit) => { line([p.x, 0, p.z], [p.x, 2.2, p.z], 0.07, tone("#3a4653", 1, far)); box([p.x, 2.75, p.z, p.dx ? 0.3 : 0.62, 1.5, p.dx ? 0.62 : 0.3, "#ffc21a"], far); if ((cx - p.x) * p.dx + (cz - p.z) * p.dz > 0) return; const X = p.x - p.dx * 0.17, Z = p.z - p.dz * 0.17; box([X, 2.75, Z, p.dx ? 0.03 : 0.5, 1.36, p.dx ? 0.5 : 0.03, "#20303f"], far); ["red", "yellow", "green"].forEach((s, j) => ball(X - p.dx * 0.04, 3.18 - j * 0.43, Z - p.dz * 0.04, 0.18, 0.18, s === lit ? ["#ff3b2f", "#ffc021", "#3dff6a"][j] : "#38424d", 0)); };

  // The passenger: small, round, and waving.
  const cloth = { batik: "#a8582c", hoodie: "#2f9a48", flannel: "#c8431a", stripe: "#1f6fc4", leather: "#3a3f47", tee: "#ff8a1f" }, shirt = cloth[rider.top] ?? "#1f6fc4";
  const person = (x, z, y, h, wave, far) => { const c = Math.cos(h) * 1.12, s = Math.sin(h) * 1.12, at = (a, b, d) => [x + a * c - d * s, y + b * 1.12, z + a * s + d * c], parts = [], add = (a, b, d, r, t, color, soft = true) => parts.push([...at(a, b, d), r * 1.12, t * 1.12, color, soft]);
    g.globalAlpha = 0.25; fill(RING.map(([a, b]) => see(x + a * 0.5, 0.01, z + b * 0.5)), "#10202e"); g.globalAlpha = 1; for (const k of [-1, 1]) { line(at(0, 0.05, k * 0.13), at(0, 0.45, k * 0.13), 0.11, "#26333f"); add(0.05, 0.06, k * 0.13, 0.15, 0.09, "#e8443a"); }
    add(0, 0.72, 0, 0.33, 0.4, shirt); add(0, 1.36, 0, 0.37, 0.36, rider.skin); add(0.02, 0.72, -0.36, 0.1, 0.27, shirt); add(0, 1.12, 0.36 + wave * 0.06, 0.1, 0.25, shirt); add(0, 1.4, 0.4 + wave * 0.16, 0.1, 0.1, rider.skin); if (rider.hat === "hijab") add(-0.1, 1.4, 0, 0.42, 0.42, "#8a5cf0"); else if (rider.hair !== "bald") add(-0.11, 1.5, 0, 0.38, 0.32, rider.hairColor); if (rider.hat === "cap" || rider.hat === "peci") add(-0.02, 1.7, 0, 0.32, 0.12, "#26333f"); for (const k of [-1, 1]) add(0.36, 1.4, k * 0.13, 0.04, 0.06, "#1c2630", false);
    for (const p of parts.sort((a, b) => deep(b[0], b[2], b[1]) - deep(a[0], a[2], a[1]))) ball(p[0], p[1], p[2], p[3], p[4], p[5], far, p[6]); };

  let gone = false, yaw = null, high = 0, spin = 0, count = 0; const spins = {};
  return {
    draw(f) {
      const now = f.now, dt = gone ? 0 : pen.start(now); if (!dt) return; const { narrow } = pen;
      yaw ??= f.h; const turn = Math.atan2(Math.sin(f.h - yaw), Math.cos(f.h - yaw)); yaw += turn * (calm ? 1 : Math.min(1, dt * 3.4)); high += ((f.above ? 1 : 0) - high) * (calm ? 1 : Math.min(1, dt * 4)); const behind = (1 - high) * (6 + narrow * 1.6) + high * (5 + narrow * 1.5), up = (1 - high) * (3.2 + narrow * 0.9) + high * (15 + narrow * 5), ahead = (1 - high) * 3.4 + high * 2, cs = Math.cos(yaw), sn = Math.sin(yaw);
      cx = f.x - cs * behind; cz = f.z - sn * behind; pen.aim([cx, up, cz], [f.x + cs * ahead, 0.5, f.z + sn * ahead]); const seen = (l) => l.filter((q) => shows(q[0], q[2], 2, 0) && deep(q[0], q[2], 0) < 62);
      ground(plan.flats.walk[0], "#ccd5dd"); for (const q of plan.flats.road) ground(q, "#5d6773"); for (const q of plan.flats.grass) if (shows(q[0], q[2], 8, 0)) ground(q, "#86d95c"); for (const [x, , z, l, , w] of plan.water) if (shows(x, z, 4, 0)) { fill(RING.map(([p, q]) => see(x + p * (l + 0.25), 0, z + q * (w + 0.25))), "#e4eef5"); fill(RING.map(([p, q]) => see(x + p * l, 0, z + q * w)), "#58c8ee"); }
      for (const q of plan.flats.yellow) if (shows(q[0], q[2], 8, 0)) ground(q, "#f2c230"); for (const q of seen(plan.flats.white)) ground(q, "#eef3f7"); for (const q of seen(bars)) ground(q, "#ffffff");
      pen.haze();
      const beat = calm ? 0.5 : 0.5 + 0.5 * Math.sin(now / 260), p = places[f.goal];
      if (!f.over) { for (let i = 6; i < f.way.length && i < 340; i += 7) { const q = f.way[i]; if (!shows(q.x, q.z, 1, 0) || deep(q.x, q.z, 0) > 60) continue; const c = Math.cos(q.h), s = Math.sin(q.h), at = (m, n) => see(q.x + m * c - n * s, 0.01, q.z + m * s + n * c); fill([at(-0.38, -0.44), at(0, -0.44), at(0.42, 0), at(0, 0.44), at(-0.38, 0.44), at(0.02, 0)], "#35b8ff"); } g.globalAlpha = 0.25 + beat * 0.25; ground([p.x, 0, p.z, p.along === "x" ? 8.5 : R * 2 - 0.4, 0, p.along === "x" ? R * 2 - 0.4 : 8.5], "#3ddc6a"); g.globalAlpha = 1; }

      // Everything that stands up, from far to near. A house counts as a little farther, because lamps and trees stand in front of it.
      for (const h of houses) put(h.h[0], h.h[2], 7, (d) => house(h, d), 2.5, 3); for (const t of trees) put(t[0][0], t[0][2], 2, (d) => d < 80 && tree(t, d)); for (const l of lamps) put(l[0][0], l[0][2], 2, (d) => d < 60 && lamp(l, d)); for (const q of plan.benches) put(q[0], q[2], 1.5, (d) => d < 40 && box(q, d)); for (const s of signs) put(s.x, s.z, 4, (d) => board(s, d)); for (const l of posts) put(l.x, l.z, 2, (d) => d < 75 && post(l, d, f.lit(l.node, l.alongX)));
      f.cars.forEach((o, i) => { spins[i] = (spins[i] ?? 0) - (o.v / crew[o.look].R) * dt; put(o.x, o.z, 3, (d) => d < 62 && pen.drive({ x: o.x, z: o.z, h: o.h, shell: crew[o.look], spin: spins[i] }, d), 0, 0.5); });
      if (!f.over) put(p.door[0], p.door[1], 5, () => { const [x, z] = p.door, foot = see(x, 0, z), head = see(x, 7, z); if (foot[2] > 1 && head[2] > 1) { const k = pen.focal * 0.9, l = g.createLinearGradient(0, sy(foot), 0, sy(head)), dim = Math.min(1, Math.max(0.15, (Math.hypot(p.x - f.x, p.z - f.z) - 4) / 14)); l.addColorStop(0, `rgba(61,220,106,${(0.3 + beat * 0.25) * dim})`); l.addColorStop(1, "rgba(61,220,106,0)"); g.fillStyle = l; g.beginPath(); g.moveTo(sx(foot) - k / foot[2], sy(foot)); g.lineTo(sx(foot) + k / foot[2], sy(foot)); g.lineTo(sx(head) + k / head[2], sy(head)); g.lineTo(sx(head) - k / head[2], sy(head)); g.fill(); } needle(x, 4.4 + beat * 0.3, z, now / 700); }, 0.4);
      if (!f.aboard || f.over) put(p.door[0], p.door[1], 2, (d) => d < 60 && person(p.door[0], p.door[1], calm || f.over ? 0 : Math.abs(Math.sin(now / 240)) * 0.07, Math.atan2(f.z - p.door[1], f.x - p.door[0]), calm ? 0.4 : Math.sin(now / 130), d));
      spin -= (f.v / mine.R) * dt; put(f.x, f.z, 3, () => pen.drive({ x: f.x, z: f.z, h: f.h, steer: f.steer, lean: calm ? 0 : Math.max(-0.05, Math.min(0.05, -f.steer * f.v * 0.016)), shell: mine, spin, sign: plate }, 0), 0, 0.5);
      count = pen.finish();
    },
    get load() { return count; }, get ready() { return pen.ready; }, get ratio() { return pen.ratio; }, get lost() { return false; }, dispose() { gone = true; },
  };
}
