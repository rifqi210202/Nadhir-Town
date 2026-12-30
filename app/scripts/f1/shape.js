// The shape of a formula car as surfaces made of points: chubby, with thick open wheels, but every team keeps its own nose, wings, side pods and engine cover.
// Metres, front is +x, y is up and z to the right of the driver. There is nothing of three.js here: car.js makes a mesh of it, and a car for a browser without a graphics card.
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, lerp = (a, b, t) => a + (b - a) * t;
export const range = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
/** Monotone cubic through points sorted by x, so a line never overshoots. */
export function curve(pts) {
  const n = pts.length, d = [], m = []; for (let i = 0; i < n - 1; i++) d.push((pts[i + 1][1] - pts[i][1]) / (pts[i + 1][0] - pts[i][0])); for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]));
  return (x) => { if (x <= pts[0][0]) return pts[0][1]; if (x >= pts[n - 1][0]) return pts[n - 1][1]; let i = 0; while (x > pts[i + 1][0]) i++; const h = pts[i + 1][0] - pts[i][0], t = (x - pts[i][0]) / h; return pts[i][1] * (1 + 2 * t) * (1 - t) ** 2 + h * m[i] * t * (1 - t) ** 2 + pts[i + 1][1] * t * t * (3 - 2 * t) + h * m[i + 1] * t * t * (t - 1); };
}
export const R = 0.415, WIDE = 0.43, WHEELS = [-1.34, 1.25], HALF = 0.96, ENDS = [-2.2, 2.24], ROOF = 1.2;
/** Where the middle of a wheel stands to the side. */
export const TRACK = HALF - WIDE / 2;

/** What makes every car another one.
 * nose: how wide the tip is, how high, how far it reaches and how square it is. inlet: the mouth of the side pods, wide and high, and how low it sits.
 * under: how deep the pods are cut in below. ramp: 0 falls at once, 1 stays high to the end. waist: how narrow it gets before the rear wheels. box: the air intake over the driver.
 * fin: the sail on the engine cover. wing: how the front wing hangs, plate: the form of its ends. rear: the plates of the rear wing, and how many posts carry it. */
export const shapes = {
  haas: { nose: [0.15, 0.36, 2.02, 2.6], inlet: [0.25, 0.2, 0.47], under: 0.42, ramp: 0.45, waist: 0.34, box: [0.17, 1.13, "round"], fin: [0.18, -1.55], wing: "flat", plate: "square", rear: ["straight", 1], gills: 5 },
  audi: { nose: [0.12, 0.33, 2.06, 3.4], inlet: [0.2, 0.27, 0.41], under: 0.28, ramp: 0.1, waist: 0.3, box: [0.15, 1.15, "tall"], fin: [0.3, -1.72], wing: "arch", plate: "cut", rear: ["cut", 1], gills: 0 },
  cadillac: { nose: [0.19, 0.37, 1.98, 3], inlet: [0.28, 0.17, 0.51], under: 0.5, ramp: 0.75, waist: 0.36, box: [0.19, 1.12, "wide"], fin: [0.1, -1.4], wing: "flat", plate: "round", rear: ["round", 2], gills: 7 },
  williams: { nose: [0.1, 0.31, 2.08, 2.2], inlet: [0.24, 0.16, 0.53], under: 0.62, ramp: 0.6, waist: 0.26, box: [0.15, 1.12, "round"], fin: [0.34, -1.75], wing: "gull", plate: "round", rear: ["straight", 1], gills: 0 },
  rb: { nose: [0.16, 0.35, 2.02, 2.2], inlet: [0.27, 0.13, 0.54], under: 0.66, ramp: 0.3, waist: 0.28, box: [0.16, 1.14, "ears"], fin: [0.22, -1.6], wing: "arch", plate: "square", rear: ["round", 1], gills: 3 },
  alpine: { nose: [0.17, 0.33, 2.0, 2.4], inlet: [0.26, 0.21, 0.46], under: 0.35, ramp: 0.9, waist: 0.32, box: [0.18, 1.14, "wide"], fin: [0.26, -1.64], wing: "gull", plate: "cut", rear: ["cut", 2], gills: 0 },
  aston: { nose: [0.13, 0.38, 2.04, 3.6], inlet: [0.29, 0.14, 0.52], under: 0.7, ramp: 0.2, waist: 0.22, box: [0.15, 1.16, "ears"], fin: [0.12, -1.42], wing: "arch", plate: "round", rear: ["straight", 2], gills: 6 },
  mclaren: { nose: [0.12, 0.32, 2.08, 2.4], inlet: [0.23, 0.24, 0.44], under: 0.55, ramp: 0.5, waist: 0.24, box: [0.14, 1.13, "round"], fin: [0.36, -1.72], wing: "gull", plate: "square", rear: ["round", 1], gills: 4 },
  redbull: { nose: [0.18, 0.3, 2.03, 2.1], inlet: [0.18, 0.28, 0.4], under: 0.72, ramp: 0.15, waist: 0.21, box: [0.18, 1.15, "tall"], fin: [0.2, -1.5], wing: "flat", plate: "cut", rear: ["cut", 1], gills: 0 },
  mercedes: { nose: [0.11, 0.35, 2.1, 2.8], inlet: [0.22, 0.12, 0.55], under: 0.78, ramp: 0.35, waist: 0.2, box: [0.15, 1.15, "ears"], fin: [0.28, -1.66], wing: "arch", plate: "round", rear: ["round", 2], gills: 5 },
  ferrari: { nose: [0.14, 0.34, 2.06, 2.3], inlet: [0.28, 0.15, 0.5], under: 0.68, ramp: 0.4, waist: 0.2, box: [0.16, 1.16, "round"], fin: [0.24, -1.6], wing: "gull", plate: "round", rear: ["straight", 1], gills: 8 },
  champion: { nose: [0.14, 0.35, 2.1, 2.3], inlet: [0.28, 0.16, 0.5], under: 0.74, ramp: 0.45, waist: 0.2, box: [0.17, 1.18, "ears"], fin: [0.4, -1.78], wing: "gull", plate: "round", rear: ["crown", 2], gills: 6 },
};
/** A superellipse: 2 is round, more is square. */
const round = (a, n) => { const c = Math.cos(a), s = Math.sin(a), p = 2 / n; return [Math.sign(c) * Math.abs(c) ** p, Math.sign(s) * Math.abs(s) ** p]; };

/** Everything but the wheels. A part is a grid of points, `rows` by `cols`, or a flat plate. `tex` names its place on the sheet of coat.js; the rest has a color of its own, or one of the livery: "a" the first, "b" the second, "w" the wings.
 * @param {string} kind @param {number} q How fine: 1 for a car you look at, less for a race. */
export function parts(kind, q = 1) {
  const c = shapes[kind], out = [], N = (n, least = 2) => Math.max(least, Math.round(n * q));
  /** `pts[i][j]` is [x, y, z]. The side you see is the one on the left going along the columns. */
  const grid = (pts, more) => out.push({ pts, shine: 0.9, ...more });
  const dark = "#111317", carbon = "#1b1e23";

  // The hull: nose, cockpit and the back of it.
  const [tip, high, reach, square] = c.nose, w = curve([[-1.8, 0.1], [-1.2, 0.2], [-0.5, 0.33], [0.05, 0.37], [0.6, 0.345], [1.15, 0.25], [reach - 0.22, tip * 1.08], [reach, tip * 0.92]]), top = curve([[-1.8, 0.44], [-0.6, 0.7], [-0.2, 0.76], [0.4, 0.745], [0.75, 0.71], [1.25, lerp(0.6, high + 0.16, 0.25)], [reach - 0.25, high + 0.08], [reach, high]]), low = curve([[-1.8, 0.27], [-1.3, 0.15], [0.55, 0.15], [1.1, 0.25], [reach - 0.3, high - 0.13], [reach, high - 0.12]]);
  const cock = [0.14, 0.44, 0.245], open = (x) => { const t = (x - cock[0]) / cock[1]; return Math.abs(t) >= 1 ? 0 : cock[2] * (1 - Math.abs(t) ** 2.6) ** 0.5; };
  const capped = (x, a, b, r) => { const d = Math.min(x - a, b - x); return d >= r ? 1 : Math.sqrt(Math.max(0, 1 - (1 - d / r) ** 2)); };
  const ends = (a, b, r, n) => [...range(0, 1, N(9, 4)).map((t) => a + r * (1 - Math.cos((t * Math.PI) / 2))), ...range(a + r, b - r, n).slice(1, -1), ...range(0, 1, N(9, 4)).map((t) => b - r + r * Math.sin((t * Math.PI) / 2))];
  const hull = (x) => {
    const e = 0.02 + 0.98 * capped(x, -1.8, reach, 0.1), W = w(x) * e, T = top(x), B = low(x), m = (T + B) / 2, h = ((T - B) / 2) * e, n = lerp(3, square, smooth(0.6, 1.5, x)), hole = open(x), pts = [], half = N(22, 9);
    for (const t of range(-Math.PI / 2, Math.PI / 2, half * 2)) { const [z, y] = round(t, n), Z = Math.max(0, z) * W, Y = m + y * h; pts.push([x, Y + (t > 0.5 ? 0.012 * (1 - (Z / W) ** 2) : 0), Z]); }
    // The upper points move aside for the hole, so its edge is one clean line.
    if (hole) { const from = pts.findIndex((p) => p[1] > T - 0.09), edge = pts[from][2], rim = pts.length - from - 1; for (let i = from; i < pts.length; i++) { const t = (i - from) / rim, z = lerp(edge, hole, t); pts[i] = [x, T - 0.09 * (1 - Math.min(1, t * 1.9)) ** 2 + 0.014 * smooth(0.55, 1, t), z]; } } else for (let i = 0; i < 0; i++) pts.push(0);
    return pts;
  };
  { const xs = [...new Set([...ends(-1.8, reach, 0.1, N(120, 26)), ...range(-1, 1, N(34, 10)).map((t) => cock[0] + cock[1] * Math.sin((t * Math.PI) / 2) * 0.9999)])].sort((a, b) => b - a), right = xs.map(hull); grid(right.map((r) => [...r].reverse()), { tex: "hullR" }); grid(right.map((r) => r.map(([x, y, z]) => [x, y, -z])), { tex: "hullL" });
    // Inside the cockpit: walls, a seat, a head rest and the wheel.
    const holes = range(0, Math.PI * 2, N(48, 16)).map((a) => { const x = cock[0] + cock[1] * Math.cos(a) * 0.999, z = open(x) * Math.sign(Math.sin(a) || 1); return [x, top(x) + 0.012, Math.abs(Math.sin(a)) < 1e-6 ? 0 : z]; }); grid([holes, holes.map(([x, y, z]) => [cock[0] + (x - cock[0]) * 0.92, y - 0.1, z * 0.9]), holes.map(([x, , z]) => [cock[0] + (x - cock[0]) * 0.8, 0.34, z * 0.8]), holes.map(() => [cock[0], 0.33, 0])], { color: "#1b1d22", shine: 0.12 });
    grid([[...holes], holes.map(([x, y, z]) => [cock[0] + (x - cock[0]) * 1.045, y + 0.012, z * 1.09]), holes.map(([x, y, z]) => [cock[0] + (x - cock[0]) * 1.075, y - 0.012, z * 1.15])], { color: carbon, shine: 0.25 }); }
  const ball = (x, y, z, rx, ry, rz, more, n = 2) => grid(range(-Math.PI / 2, Math.PI / 2, N(14, 6)).map((a) => range(0, Math.PI * 2, N(24, 9)).map((b) => { const [k, u] = round(a, n), [f, g] = round(b, n); return [x + f * k * rx, y + u * ry, z + g * k * rz]; })), more);
  ball(-0.27, 0.72, 0, 0.13, 0.13, 0.225, { color: "#2b2e34", shine: 0.1 }, 3.4); ball(0.4, 0.665, 0, 0.022, 0.06, 0.12, { color: dark, shine: 0.3 }, 4); ball(0.382, 0.672, 0, 0.012, 0.03, 0.045, { color: "#5fe0c0", shine: 0.5 }, 5);

  /** A tube along points. */
  const tube = (path, r, more, flat = 1) => { const at = path.map((p, i) => { const a = path[Math.max(0, i - 1)], b = path[Math.min(path.length - 1, i + 1)], d = b.map((v, k) => v - a[k]), l = Math.hypot(...d) || 1, u = d.map((v) => v / l), s = Math.abs(u[1]) > 0.85 ? [1, 0, 0] : [0, 1, 0], X = [u[1] * s[2] - u[2] * s[1], u[2] * s[0] - u[0] * s[2], u[0] * s[1] - u[1] * s[0]], lx = Math.hypot(...X), x = X.map((v) => v / lx), y = [u[1] * x[2] - u[2] * x[1], u[2] * x[0] - u[0] * x[2], u[0] * x[1] - u[1] * x[0]]; return range(0, Math.PI * 2, N(12, 5)).map((t) => p.map((v, k) => v + r * (x[k] * Math.cos(t) + y[k] * Math.sin(t) * flat))); }); grid(at, more); };
  const spline = (pts, n) => { const f = (k) => curve(pts.map((p, i) => [i, p[k]])), [a, b, d] = [f(0), f(1), f(2)]; return range(0, pts.length - 1, n).map((t) => [a(t), b(t), d(t)]); };
  // The halo: one post in front, and a ring around the head of the driver.
  tube(spline([[0.7, 0.71, 0], [0.62, 0.86, 0], [0.5, 0.985, 0]], N(10, 4)), 0.032, { color: "halo", shine: 0.6 }, 1.5); { const arm = [[-0.36, 0.8, 0.29], [-0.24, 0.93, 0.3], [0.05, 0.99, 0.295], [0.34, 1.0, 0.21], [0.49, 1.0, 0.08], [0.51, 1.0, 0]]; tube([...spline(arm, N(26, 9)), ...spline(arm.map(([x, y, z]) => [x, y, -z]), N(26, 9)).reverse().slice(1)], 0.042, { color: "halo", shine: 0.6 }); }

  // The engine cover, with the intake over the head of the driver.
  { const [bw, bh, form] = c.box, a = -1.78, b = -0.3, up = curve([[a, 0.46], [-1.45, 0.58], [-1.0, 0.82], [-0.6, 1.03], [b, bh]]), foot = curve([[a, 0.1], [-1.2, 0.2], [-0.7, 0.29], [b, 0.27]]), neck = curve([[a, 0.05], [-1.3, 0.055], [-0.8, 0.1], [-0.45, bw * 0.94], [b, bw]]), n = form === "tall" ? 3.2 : form === "wide" ? 3 : 2.3;
    const section = (x, k = 1) => { const T = up(x), B = 0.46, W = foot(x), S = neck(x), head = Math.min(0.3, (T - B) * 0.6), mid = T - head / 2, pts = []; for (const t of range(0, 1, N(14, 5))) { const y = lerp(B, mid, t); pts.push([y, lerp(W, S, smooth(0, 0.85, t) ** 0.8)]); } for (const t of range(0, Math.PI / 2, N(12, 5)).slice(1)) { const [z, y] = round(t, n); pts.push([mid + (y * head) / 2, S * z]); } const all = [...pts, ...pts.slice(0, -1).reverse().map(([y, z]) => [y, -z])], cy = mid - 0.02; return all.map(([y, z]) => [x, lerp(cy, y, k), z * k]); };
    grid(range(b, a, N(60, 14)).map((x) => section(x)), { tex: "cover" });
    // Its mouth: a lip, and dark inside.
    const face = section(b).filter((p) => p[1] > bh - 0.31), m = bh - 0.17, ring = (k, x) => face.map(([, y, z]) => [x, m + (y - m) * k, z * k]); grid([ring(0.76, b - 0.03), ring(0.8, b + 0.014), ring(0.92, b + 0.02), ring(1, b)], { color: "a" }); const mouth = ring(0.76, b - 0.03); grid([ring(0, b - 0.09), mouth], { color: "#08090b", shine: 0.05 }); grid([[...face.map(() => [b + 0.002, bh - 0.3, 0])], ring(0.98, b + 0.002)], { color: carbon, shine: 0.3 });
    if (form === "ears") for (const s of [-1, 1]) { ball(b - 0.08, bh - 0.21, s * (bw + 0.045), 0.1, 0.055, 0.045, { color: "a" }, 2.6); ball(b + 0.002, bh - 0.21, s * (bw + 0.047), 0.03, 0.036, 0.028, { color: "#08090b", shine: 0.05 }, 2.4); }
    if (form === "round" || form === "wide") for (const s of [-1, 1]) tube([[b + 0.018, bh - 0.3, s * bw * 0.45], [b + 0.018, bh - 0.02, s * bw * 0.22]], 0.012, { color: carbon, shine: 0.4 });
    // The sail behind it, and the little camera on top.
    const [f, back] = c.fin, front = -0.72, edge = range(0, 1, N(18, 6)).map((t) => { const x = lerp(front, back, t); return [x, up(x) + (t < 0.7 ? smooth(0, 0.62, t) * f * 0.8 : f * 0.8)]; }); plate([...edge, [back + 0.02, up(back)], [lerp(front, back, 0.5), up(lerp(front, back, 0.5)) - 0.05], [front, up(front) - 0.03]], -0.013, 0.013, { tex: "fin" });
    { const y = up(b - 0.12); ball(b - 0.12, y + 0.012, 0, 0.05, 0.03, 0.026, { color: carbon, shine: 0.4 }, 4); ball(b - 0.12, y + 0.052, 0, 0.08, 0.026, 0.085, { color: "cam", shine: 0.4 }, 5); } }
  /** A flat thing: its outline in x and y, from z0 to z1. */
  function plate(poly, z0, z1, more) { out.push({ plate: poly, z0, z1, shine: 0.9, ...more }); }

  // The side pods.
  { const [iw, ih, y0] = c.inlet, f = 0.5, end = -1.42, zi = 0.24, outer = curve([[end, c.waist], [-1.02, c.waist + 0.06], [-0.62, 0.62], [-0.1, 0.79], [f, zi + 0.09 + iw * 1.55]]), T = curve([[end, 0.33], [-1.0, lerp(0.38, 0.52, c.ramp)], [-0.5, lerp(0.5, 0.63, c.ramp)], [0.1, y0 + ih * 0.72 + 0.06], [f, y0 + ih * 0.5 + 0.045]]), B = curve([[end, 0.16], [-0.6, 0.15], [0.15, lerp(y0 - ih * 0.5 - 0.03, 0.16, 0.45)], [f, y0 - ih * 0.5 - 0.035]]);
    const section = (x) => { const W = outer(x), t = T(x), b = B(x), m = (t + b) / 2, h = (t - b) / 2, dig = c.under * smooth(-1.25, -0.2, x) * (1 - 0.75 * smooth(0.3, f, x)); return range(-Math.PI / 2, Math.PI / 2, N(30, 10)).map((a) => { const [z, y] = round(a, 2.9), low = clamp(-Math.sin(a), 0, 1); return [x, m + y * h, zi + (W - zi) * Math.max(0, z) * (1 - dig * 0.62 * low ** 1.2)]; }); };
    const rows = range(f, end, N(56, 13)).map(section), mouth = section(f), m = [(T(f) + B(f)) / 2, zi + (outer(f) - zi) * 0.52], ring = (k, x) => mouth.map(([, y, z]) => [x, m[0] + (y - m[0]) * k, m[1] + (z - m[1]) * (z < zi + 0.01 ? 1 : k)]);
    for (const s of [-1, 1]) { const side = (g) => g.map((r) => { const o = r.map(([x, y, z]) => [x, y, z * s]); return s > 0 ? o.reverse() : o; }); grid(side(rows), { tex: s > 0 ? "podR" : "podL" }); grid(side([ring(0.8, f - 0.05), ring(0.82, f + 0.016), ring(0.93, f + 0.022), ring(1, f)]), { color: "a" }); grid(side([ring(0, f - 0.16), ring(0.8, f - 0.05)]), { color: "#08090b", shine: 0.05 });
      // Slots that let the hot air out.
      for (let i = 0; i < c.gills; i++) { const x = -0.12 - i * 0.085, y = T(x) + 0.004, z = lerp(zi, outer(x), 0.42); tube([[x - 0.03, y, s * (z - 0.075)], [x + 0.012, y + 0.002, s * (z + 0.085)]], 0.013, { color: "#0c0d10", shine: 0.1 }); }
      // A mirror on two thin feet, and the blade that turns the air behind the front wheel.
      ball(0.56, 0.83, s * 0.53, 0.05, 0.05, 0.095, { color: "mirror" }, 4); ball(0.522, 0.83, s * 0.53, 0.02, 0.036, 0.075, { color: "#9fb4c4", shine: 1 }, 5); tube([[0.55, 0.7, s * 0.31], [0.555, 0.8, s * 0.46]], 0.014, { color: carbon, shine: 0.4 }); plate([[0.86, 0.13], [0.66, 0.13], [0.6, 0.42], [0.68, 0.47], [0.8, 0.34]], s * 0.6 - 0.012, s * 0.6 + 0.012, { color: "b" }); } }
  // The floor: a wide dark blade, curled up along its edge, with the tunnel at the back.
  { const edge = curve([[-1.78, 0.47], [-1.0, 0.5], [-0.75, 0.82], [-0.1, 0.85], [0.6, 0.66], [0.88, 0.4]]), rows = range(0.88, -1.78, N(40, 12)); for (const [y, flip] of [[0.125, false], [0.07, true]]) grid(rows.map((x) => { const r = range(-1, 1, N(14, 6)).map((t) => [x, y + 0.16 * smooth(-1.25, -1.8, x) * (flip ? 1 : 0.55), t * edge(x)]); return flip ? r : r.reverse(); }), { color: carbon, shine: 0.08 });
    for (const s of [-1, 1]) { tube(rows.filter((x) => x > -1.02 && x < 0.62).map((x) => [x, 0.1, s * edge(x)]), 0.036, { color: "floor", shine: 0.4 }); for (const z of [0.12, 0.3]) plate([[-1.95, 0.2], [-1.95, 0.32], [-1.6, 0.26], [-1.4, 0.09]], s * z - 0.01, s * z + 0.01, { color: dark, shine: 0.3 }); plate([[-2.0, 0.1], [-2.0, 0.38], [-1.72, 0.36], [-1.5, 0.12]], s * 0.46 - 0.012, s * 0.46 + 0.012, { color: carbon, shine: 0.4 }); }
    grid(range(-1.5, -1.98, N(8, 3)).map((x) => range(-0.46, 0.46, N(10, 4)).reverse().map((z) => [x, lerp(0.1, 0.36, smooth(-1.4, -2.1, x)), z])), { color: dark, shine: 0.3 });
    ball(-1.86, 0.44, 0, 0.05, 0.085, 0.055, { color: "#2a0508", shine: 0.4 }, 4); ball(-1.905, 0.44, 0, 0.02, 0.066, 0.038, { color: "#ff2b2b", shine: 0.7 }, 5); }

  // Arms that hold the wheels.
  for (const s of [-1, 1]) for (const [x, inner] of [[WHEELS[1], 0.2], [WHEELS[0], 0.16]]) { const z = s * (TRACK - 0.14), on = (a, b) => tube([a, b], 0.019, { color: carbon, shine: 0.5 }, 2.1), front = x > 0; on([x + 0.24, front ? 0.5 : 0.46, s * inner], [x + 0.03, R + 0.15, z]); on([x - 0.26, front ? 0.52 : 0.48, s * (inner + 0.03)], [x - 0.03, R + 0.15, z]); on([x + 0.22, 0.27, s * inner], [x + 0.03, R - 0.14, z]); on([x - 0.28, 0.25, s * (inner + 0.04)], [x - 0.03, R - 0.14, z]); on([x + 0.02, front ? 0.55 : 0.5, s * inner], [x, R - 0.08, z]); ball(x, R, s * (TRACK - 0.15), 0.21, 0.21, 0.07, { color: dark, shine: 0.3 }, 3); }

  // The front wing: three blades over each other, and a plate at each end.
  /** A blade along z: where its front edge is, how long it is, and how high both edges are. */
  const blade = (span, at, more, zs = N(44, 14)) => { const prof = range(0, Math.PI * 2, N(16, 7)).map((a) => [(1 + Math.cos(a)) / 2, Math.sin(a)]); grid(range(-span, span, zs).map((z) => { const { x, long, y, rise, thick = 0.022 } = at(z); return prof.map(([k, u]) => [x - long * k, y + rise * k ** 1.25 + u * thick * Math.sin(Math.PI * (0.08 + 0.92 * (1 - k)) ** 0.6), z]); }), more); };
  { const S = 0.9, bow = { flat: () => 0, arch: (t) => 0.045 * (1 - t * t), gull: (t) => 0.055 * Math.sin(Math.min(1, t * 1.15) * Math.PI) }[c.wing], fall = { flat: 0.0, arch: 0.02, gull: -0.015 }[c.wing];
    [[2.23, 0.17, 0.105, 0.025], [2.085, 0.15, 0.15, 0.045], [1.96, 0.14, 0.205, 0.07]].forEach(([x, long, y, rise], i) => blade(S, (z) => { const t = Math.abs(z) / S; return { x: x - 0.11 * t ** 1.8, long: long * (1 - (0.22 + i * 0.1) * t), y: y + bow(t) * (1 - i * 0.12) - fall * t * i, rise: rise * (i ? 1 - 0.35 * (1 - t) : 1), thick: 0.026 - i * 0.004 }; }, { tex: `wing${i}` }));
    const plan = { square: [[2.14, 0.07], [1.68, 0.07], [1.66, 0.36], [1.92, 0.36], [2.1, 0.22]], cut: [[2.16, 0.07], [1.76, 0.07], [1.62, 0.2], [1.62, 0.4], [1.8, 0.4], [2.06, 0.18]], round: [[2.13, 0.07], [1.74, 0.07], [1.66, 0.14], [1.64, 0.28], [1.7, 0.38], [1.82, 0.385], [1.98, 0.32], [2.1, 0.2], [2.15, 0.12]] }[c.plate].map(([x, y]) => [1.75 + (x - 1.62) * 0.85, y]);
    for (const s of [-1, 1]) { plate(plan, s * (S + 0.012) - 0.014, s * (S + 0.012) + 0.014, { tex: s > 0 ? "endR" : "endL" }); tube([[reach - 0.12, high - 0.08, s * tip * 0.6], [2.06, 0.13, s * tip * 0.75]], 0.022, { color: "a" }, 2.2); } }
  // The rear wing: two blades, the plates, and the post or posts below it.
  { const S = 0.66, [form, posts] = c.rear, y0 = 0.93; blade(S, (z) => ({ x: -1.72, long: 0.3, y: y0 + (form === "round" ? 0.02 * (z / S) ** 2 : 0) - (form === "crown" ? 0.05 * (1 - (z / S) ** 2) : 0), rise: 0.1, thick: 0.034 }), { tex: "rearA" }, N(20, 6)); blade(S, () => ({ x: -1.94, long: 0.2, y: y0 + 0.115, rise: 0.12, thick: 0.024 }), { tex: "rearB" }, N(20, 6)); blade(0.42, () => ({ x: -1.78, long: 0.2, y: 0.5, rise: 0.06, thick: 0.02 }), { color: carbon, shine: 0.5 }, N(8, 3));
    const plan = { straight: [[-1.62, 0.8], [-1.62, 1.14], [-2.18, 1.2], [-2.18, 0.74], [-2.0, 0.42], [-1.86, 0.42], [-1.84, 0.68]], cut: [[-1.6, 0.86], [-1.7, 1.18], [-2.16, 1.2], [-2.2, 0.96], [-2.06, 0.62], [-2.04, 0.42], [-1.88, 0.42], [-1.84, 0.74]], round: [[-1.62, 0.84], [-1.63, 1.02], [-1.7, 1.14], [-1.84, 1.19], [-2.12, 1.2], [-2.19, 1.12], [-2.19, 0.84], [-2.1, 0.62], [-2.02, 0.42], [-1.87, 0.42], [-1.84, 0.66], [-1.74, 0.76]], crown: [[-1.6, 0.86], [-1.62, 1.24], [-1.76, 1.14], [-1.9, 1.28], [-2.03, 1.15], [-2.18, 1.26], [-2.2, 0.88], [-2.06, 0.62], [-2.02, 0.42], [-1.87, 0.42], [-1.84, 0.7]] }[form];
    for (const s of [-1, 1]) { plate(plan, s * (S + 0.012) - 0.016, s * (S + 0.012) + 0.016, { tex: s > 0 ? "plateR" : "plateL" }); for (const y of [0.52, 0.62]) ball(-2.03 - (y - 0.52) * 0.5, y, s * (S + 0.012), 0.014, 0.036, 0.024, { color: "#ff2b2b", shine: 0.7 }, 4); }
    for (const z of posts === 2 ? [-0.13, 0.13] : [0]) tube(spline([[-1.62, 0.5, z], [-1.62, 0.8, z], [-1.7, 1.02, z], [-1.8, 1.0, z]], N(12, 5)), 0.024, { color: carbon, shine: 0.6 }, 1); }
  return out;
}
/** The wheel, around its own middle, with its outer side at +z. `stripe` is the color of the ring on the tire. */
export function wheel(q = 1) {
  const out = [], n = Math.max(14, Math.round(56 * q)), h = WIDE / 2, ring = (rows, more) => out.push({ pts: rows.map(([r, z]) => range(0, Math.PI * 2, n).map((a) => [Math.cos(a) * r * R, Math.sin(a) * r * R, z])), shine: 0.3, ...more });
  ring([[0.0, -h + 0.05], [0.62, -h + 0.05], [0.68, -h + 0.02], [0.8, -h], [0.93, -h + 0.02], [0.985, -h + 0.055], [1, -h + 0.1], [1, h - 0.1], [0.985, h - 0.055], [0.93, h - 0.02], [0.86, h - 0.002]], { color: "#1d1f23", shine: 0.22 });
  ring([[0.86, h - 0.002], [0.8, h + 0.002]], { color: "stripe", shine: 0.3 }); ring([[0.8, h + 0.002], [0.7, h - 0.006], [0.66, h - 0.02]], { color: "#1d1f23", shine: 0.22 });
  // The cover of the rim, with a ring in the color of the team and blades like a fan.
  ring([[0.66, h - 0.02], [0.64, h - 0.004], [0.59, h - 0.006]], { color: "rimA", shine: 0.9 }); ring([[0.59, h - 0.006], [0.56, h - 0.045], [0.2, h - 0.075]], { color: "#24272d", shine: 0.5 }); ring([[0.2, h - 0.075], [0.19, h - 0.03], [0.13, h - 0.02]], { color: "rimB", shine: 0.9 }); ring([[0.13, h - 0.02], [0.12, h + 0.004], [0, h + 0.008]], { color: "#d9dde2", shine: 1 });
  const k = q > 0.5 ? 9 : 5; for (let i = 0; i < k; i++) { const a = (i / k) * Math.PI * 2, at = (r, t, z) => [Math.cos(a + t) * r * R, Math.sin(a + t) * r * R, z]; out.push({ pts: [[at(0.19, -0.16, h - 0.035), at(0.4, 0.1, h - 0.022), at(0.59, 0.32, h - 0.008)], [at(0.19, 0.22, h - 0.035), at(0.4, 0.36, h - 0.022), at(0.59, 0.5, h - 0.008)]], color: "rimC", shine: 0.8 }); }
  return out;
}
