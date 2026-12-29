// Draws in 3D without a graphics card: every face is worked out here and painted on a plain canvas, from far to near.
// The town of the taxi (scripts/taxi/soft.js) and the ground of the driving school (scripts/school/soft.js) are painted with it when WebGL will not work.
// The ground is that of the games: x to the right, z to the viewer, and a heading that grows when the car turns right.
const SKY = [154, 220, 255], SUN = [-0.38, 0.76, 0.53], NEAR = 0.35, tau = Math.PI * 2;
const rgb = (c) => { const n = parseInt(c.length === 4 ? c.slice(1).replace(/./g, "$&$&") : c.slice(1, 7), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const tones = new Map();
/** A color in this light, seen from this far: things pale towards the sky. */
export function tone(color, light, far) { const l = Math.round(light * 24), f = Math.max(0, Math.min(12, Math.round(((far - 42) / 75) * 12))), key = `${color}${l}/${f}`; let s = tones.get(key); if (!s) { const c = rgb(color); s = `rgb(${c.map((v, i) => { const a = Math.min(255, (v * l) / 24); return Math.round(a + (SKY[i] - a) * (f / 14)); }).join(",")})`; tones.set(key, s); } return s; }
export const lightOf = (nx, ny, nz) => 0.68 + 0.4 * Math.max(0, nx * SUN[0] + ny * SUN[1] + nz * SUN[2]);
/** Half of a round shape seen from the side: a circle that was pressed into a box. */
export const round = (cx, cy, rx, ry, e, n) => Array.from({ length: n }, (_, i) => { const a = (i / n) * tau, c = Math.cos(a), s = Math.sin(a); return [cx + rx * Math.sign(c) * Math.abs(c) ** (2 / e), cy + ry * Math.sign(s) * Math.abs(s) ** (2 / e)]; });
const HULL = round(0, 0.61, 1.34, 0.36, 3.4, 26), HULL_IN = round(0, 0.61, 1.24, 0.29, 3.2, 26), CAB = [[0.86, 0.9], ...round(-0.12, 0.96, 0.92, 0.56, 2.6, 30).filter(([, y]) => y > 0.93), [-1.05, 0.9]], RING = Array.from({ length: 14 }, (_, i) => [Math.cos((i / 14) * tau), Math.sin((i / 14) * tau)]);
const cabWide = (y) => 0.74 - 0.2 * ((y - 0.9) / 0.6), cabAt = (y, end) => -0.12 + end * 0.92 * (1 - Math.min(1, Math.abs((y - 0.96) / 0.56)) ** 2.6) ** (1 / 2.6);
export const card = (text, back, front, W = 512) => { const c = document.createElement("canvas"); c.width = W; c.height = 86; const x = c.getContext("2d"); x.fillStyle = back; x.fillRect(0, 0, W, 86); x.strokeStyle = "#fff"; x.lineWidth = 5; x.strokeRect(6, 6, W - 12, 74); x.fillStyle = front; x.textAlign = "center"; x.textBaseline = "middle"; x.font = '54px "Lilita One", sans-serif'; x.fillText(text, W / 2, 46, W - 52); return c; };


/** @param {HTMLCanvasElement} canvas
 * @param {{ picture: string; fov: number; tall: number; pale: number; land: string }} o The hills far away and how high and clear they are, and the color of the land up to there. */
export function createPen(canvas, { picture, fov, tall, pale, land }) {
  const g = canvas.getContext("2d", { alpha: false }); if (!g) throw new Error("no canvas");
  /** How far you can see. A slow device sees less far, so the ride stays smooth. */
  let FAR = 105, ready = false, ratio = Math.min(2, window.devicePixelRatio || 1), slow = 0, last = 0, frames = 0; const back = new Image(); back.onload = back.onerror = () => { ready = true; }; back.src = picture.replace(/^["']|["']$/g, "");
  // The camera: where it is, and the three ways it points.
  let W = 1, H = 1, focal = 1, edge = 0, dipness = 0, yaw = 0, cx = 0, cy = 0, cz = 0, fx = 1, fy = 0, fz = 0, rx = 0, rz = 1, ux = 0, uy = 1, uz = 0;
  const see = (x, y, z) => { const a = x - cx, b = y - cy, c = z - cz; return [a * rx + c * rz, a * ux + b * uy + c * uz, a * fx + b * fy + c * fz]; }, deep = (x, z, y = 1) => (x - cx) * fx + (y - cy) * fy + (z - cz) * fz;
  const sx = (p) => W / 2 + (focal * p[0]) / p[2], sy = (p) => H / 2 - (focal * p[1]) / p[2];
  const shows = (x, z, size, y = 1) => { const p = see(x, y, z); return p[2] > -size && p[2] < FAR + 25 && Math.abs(p[0]) < Math.max(0, p[2]) * (W / 2 / focal) + size * 1.6; };
  /** Fills a flat face. The part behind the camera is cut off. */
  const fill = (points, color, edge) => {
    let q = points, cut = false; for (const p of points) if (p[2] < NEAR) cut = true;
    if (cut) { q = []; points.forEach((a, i) => { const b = points[(i + 1) % points.length]; if (a[2] >= NEAR) q.push(a); if (a[2] >= NEAR !== b[2] >= NEAR) { const k = (NEAR - a[2]) / (b[2] - a[2]); q.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, NEAR]); } }); if (q.length < 3) return; }
    g.beginPath(); q.forEach((p, i) => (i ? g.lineTo(sx(p), sy(p)) : g.moveTo(sx(p), sy(p)))); g.closePath(); g.fillStyle = color; g.fill(); if (edge) { g.strokeStyle = color; g.lineWidth = edge; g.stroke(); } };
  const ground = ([x, , z, l, , w], color, y = 0) => fill([see(x - l / 2, y, z - w / 2), see(x + l / 2, y, z - w / 2), see(x + l / 2, y, z + w / 2), see(x - l / 2, y, z + w / 2)], color);
  /** The faces of a box that you can see, each with its corners from the bottom left to the top left. */
  const box = ([x, y, z, l, h, w, c], far, face) => { const a = x - l / 2, b = x + l / 2, d = y - h / 2, e = y + h / 2, m = z - w / 2, n = z + w / 2, one = (p, light, side) => { const q = p.map((v) => see(...v)); fill(q, tone(c ?? "#ffffff", light, far), 0.8); face?.(q, side); };
    if (cx < a) one([[a, d, m], [a, d, n], [a, e, n], [a, e, m]], 0.9, 0); if (cx > b) one([[b, d, n], [b, d, m], [b, e, m], [b, e, n]], 0.74, 1); if (cz < m) one([[b, d, m], [a, d, m], [a, e, m], [b, e, m]], 0.8, 2); if (cz > n) one([[a, d, n], [b, d, n], [b, e, n], [a, e, n]], 1, 3); if (cy > e) one([[a, e, m], [b, e, m], [b, e, n], [a, e, n]], 1.05, 4); };
  const mixed = (q, u, v) => { const a = 1 - u, b = 1 - v; return [0, 1, 2].map((i) => (q[0][i] * a + q[1][i] * u) * b + (q[3][i] * a + q[2][i] * u) * v); }, part = (q, u0, v0, u1, v1) => [mixed(q, u0, v0), mixed(q, u1, v0), mixed(q, u1, v1), mixed(q, u0, v1)];
  const line = (a, b, wide, color) => { const p = see(...a), q = see(...b); if (p[2] < NEAR || q[2] < NEAR) return; g.beginPath(); g.moveTo(sx(p), sy(p)); g.lineTo(sx(q), sy(q)); g.lineWidth = Math.max(0.8, (focal * wide * 2) / ((p[2] + q[2]) / 2)); g.strokeStyle = color; g.lineCap = "round"; g.stroke(); };
  /** A ball, or an egg when it is taller than wide. `soft` gives it a bright and a dark side. */
  const ball = (x, y, z, r, tall, color, far, soft) => { const p = see(x, y, z); if (p[2] < 0.7) return; const a = (focal * r) / p[2], b = (focal * tall) / p[2], X = sx(p), Y = sy(p), put = (dx, dy, k, light) => { g.beginPath(); g.ellipse(X + dx * a, Y + dy * b, a * k, b * k, 0, 0, tau); g.fillStyle = tone(color, light, far); g.fill(); }; if (!soft || a < 2.5) return put(0, 0, 1, 0.95); put(0, 0, 1, 0.76); put(-0.09, -0.11, 0.88, 0.95); put(-0.26, -0.32, 0.5, 1.1); };
  /** A picture on a face. It is laid down in strips, so it also looks right from the side. */
  const paste = (img, q, far) => { if (q.some((p) => p[2] < 0.5) || far > 60) return; if (sx(q[1]) < sx(q[0])) q = [q[1], q[0], q[3], q[2]]; const n = far < 14 && img.width > 300 ? 32 : 8, w = img.width / n; for (let i = 0; i < n; i++) { const [a, , , d] = part(q, i / n, 0, (i + 1) / n, 1), x = sx(d), y = sy(d), c = mixed(q, (i + 1) / n, 1); g.save(); g.transform((sx(c) - x) / w, (sy(c) - y) / w, (sx(a) - x) / img.height, (sy(a) - y) / img.height, x, y); g.drawImage(img, i * w, 0, w, img.height, 0, 0, w + 0.6, img.height); g.restore(); } };
  /** Something round with a straight side, between two middles: a pole, a tire, a cone. */
  const tube = (a, r0, b, r1, color, far) => { const p = see(...a), q = see(...b); if (p[2] < 0.5 || q[2] < 0.5) return; const X = sx(p), Y = sy(p), U = sx(q), V = sy(q), m = (focal * r0) / p[2], n = (focal * r1) / q[2], w = Math.atan2(V - Y, U - X), len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) || 1, to = [(b[0] - a[0]) / len, (b[1] - a[1]) / len, (b[2] - a[2]) / len], flat = (e) => { const d = [cx - e[0], cy - e[1], cz - e[2]], l = Math.hypot(...d); return (d[0] * to[0] + d[1] * to[1] + d[2] * to[2]) / l; }, fa = flat(a), fb = flat(b), dx = -Math.sin(w), dy = Math.cos(w), end = (x, y, r, f, c) => { g.beginPath(); g.ellipse(x, y, Math.max(0.3, r * Math.abs(f)), r, w, 0, tau); g.fillStyle = c; g.fill(); }, body = tone(color, 0.9, far);
    if (fb > 0) end(X, Y, m, fa, body); else end(U, V, n, fb, body); g.beginPath(); g.moveTo(X + dx * m, Y + dy * m); g.lineTo(U + dx * n, V + dy * n); g.lineTo(U - dx * n, V - dy * n); g.lineTo(X - dx * m, Y - dy * m); g.closePath(); g.fillStyle = body; g.fill(); if (fb > 0) end(U, V, n, fb, tone(color, 1.06, far)); else if (fa < 0) end(X, Y, m, fa, tone(color, 0.7, far)); };
  /** A flat shape on the ground, given in the space of something that stands at x, z and looks along h. */
  const mark = (x, z, h, points, color, alpha = 1) => { const c = Math.cos(h), s = Math.sin(h); g.globalAlpha = alpha; fill(points.map(([a, b]) => see(x + a * c - b * s, 0, z + a * s + b * c)), color); g.globalAlpha = 1; };
  const slab = (a, b, l, w) => [[a - l / 2, b - w / 2], [a + l / 2, b - w / 2], [a + l / 2, b + w / 2], [a - l / 2, b + w / 2]];
  /** The green diamond that hangs over the place to go to. */
  const needle = (x, y, z, w) => { const c = [0, 1, 2, 3].map((i) => [x + Math.cos(w + (i * tau) / 4) * 0.5, z + Math.sin(w + (i * tau) / 4) * 0.5]); c.map((q, i) => [q, c[(i + 1) % 4]]).sort((m, n) => deep(n[0][0] + n[1][0], n[0][1] + n[1][1]) - deep(m[0][0] + m[1][0], m[0][1] + m[1][1])).forEach(([q, r], i) => fill([see(q[0], y + 0.48, q[1]), see(r[0], y + 0.48, r[1]), see(x, y - 0.48, z)], ["#1f9a48", "#1f9a48", "#2fc25c", "#5cf08a"][i])); if (cy > y) fill(c.map((q) => see(q[0], y + 0.48, q[1])), "#8bffae"); };
  const crown = (a, far) => ball(a[0], a[1], a[2], a[3], a[4], a[6], far, true), tree = ([t, a, b], far) => { line([t[0], 0, t[2]], [t[0], t[1] * 2, t[2]], t[3], tone("#94623a", 0.95, far)); crown(a, far); crown(b, far); };

  // The cars: a round hull with a cabin on top, made of flat faces. Only those that look at the camera are painted.
  /** `sign` is what it carries on its roof: a picture, and the colors of the box behind it. */
  const drive = ({ x, z, h, steer = 0, paint, spin = 0, sign, stops = false }, far) => {
    const c = Math.cos(h), s = Math.sin(h), at = (a, y, b) => [x + a * c - b * s, y, z + a * s + b * c], v = (a, y, b) => see(...at(a, y, b)), eyeX = (cx - x) * c + (cz - z) * s, eyeZ = -(cx - x) * s + (cz - z) * c;
    /** A face given by corners in the car's own space. It is skipped when it looks away. */
    const face = (p, color, flat, edge = 0.8) => { const [a, b, d] = [p[0], p[1], p[p.length - 1]], u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...n) || 1; if ((eyeX - a[0]) * n[0] + (cy - a[1]) * n[1] + (eyeZ - a[2]) * n[2] <= 0) return false; fill(p.map((q) => v(...q)), tone(color, flat ?? lightOf((n[0] * c - n[2] * s) / l, n[1] / l, (n[0] * s + n[2] * c) / l), far), edge); return true; };
    g.globalAlpha = 0.26; fill(round(0, 0, 1.5, 0.98, 3, 24).map(([a, b]) => v(a, 0.01, b)), "#10202e"); g.globalAlpha = 1;
    const wheel = (a, k, again) => { const t = a > 0 ? steer : 0, tc = Math.cos(t), ts = Math.sin(t), p = (q, r, b) => [a + q[0] * r * tc - b * ts, 0.31 + q[1] * r, k * 0.7 + q[0] * r * ts + b * tc], o = k * 0.15, ring = (r, b) => (k > 0 ? [...RING].reverse() : RING).map((q) => p(q, r, b)); if (!again) RING.forEach((q, i) => { const n = RING[(i + 1) % RING.length]; const f = [p(q, 0.31, -0.15), p(n, 0.31, -0.15), p(n, 0.31, 0.15), p(q, 0.31, 0.15)]; if (!face(f, "#1c2127", 0.95)) return; }); if (eyeZ * k > 0.7) { fill(ring(0.31, o).map((q) => v(...q)), tone("#1c2127", 1, far)); fill(ring(0.2, o + k * 0.01).map((q) => v(...q)), tone("#dfe6ec", 1, far)); if (far < 22) for (let i = 0; i < 5; i++) { const w = spin + (i / 5) * tau; line(at(...p([Math.cos(w), Math.sin(w)], 0.05, o + k * 0.02)), at(...p([Math.cos(w), Math.sin(w)], 0.19, o + k * 0.02)), 0.02, tone("#59636e", 1, far)); } } };
    for (const a of [-0.8, 0.8]) for (const k of [-1, 1]) wheel(a, k);
    HULL.forEach((p, i) => { const q = HULL[(i + 1) % HULL.length], a = HULL_IN[i], b = HULL_IN[(i + 1) % HULL.length], dark = Math.max(p[1], q[1]) < 0.4 ? "#39434d" : paint; face([[p[0], p[1], -0.66], [q[0], q[1], -0.66], [q[0], q[1], 0.66], [p[0], p[1], 0.66]], dark); face([[p[0], p[1], 0.66], [q[0], q[1], 0.66], [b[0], b[1], 0.82], [a[0], a[1], 0.82]], dark); face([[a[0], a[1], -0.82], [b[0], b[1], -0.82], [q[0], q[1], -0.66], [p[0], p[1], -0.66]], dark); });
    face(HULL_IN.map((p) => [p[0], p[1], 0.82]), paint); face([...HULL_IN].reverse().map((p) => [p[0], p[1], -0.82]), paint);
    if (eyeX < -1.34) { const rear = (y0, y1, b0, b1, color, l = 1) => fill([v(-1.35, y0, b0), v(-1.35, y0, b1), v(-1.33, y1, b1), v(-1.33, y1, b0)], tone(color, l, far)); for (const k of [-1, 1]) { rear(0.6, 0.78, k * 0.36, k * 0.64, "#7c1512"); rear(0.62, 0.76, k * 0.38, k * 0.62, stops ? "#ff4a38" : "#d8281f"); } rear(0.63, 0.7, -0.36, 0.36, "#39434d"); rear(0.43, 0.57, -0.24, 0.24, "#f5f7f9"); }
    if (eyeX > 1.34) { const nose = (y0, y1, b0, b1, color) => fill([v(1.35, y0, b0), v(1.35, y0, b1), v(1.34, y1, b1), v(1.34, y1, b0)], tone(color, 1, far)); nose(0.42, 0.56, -0.4, 0.4, "#26333f"); for (const k of [-1, 1]) { const o = at(1.33, 0.7, k * 0.48); ball(o[0], o[1], o[2], 0.15, 0.13, "#26333f", far); ball(o[0], o[1], o[2], 0.12, 0.105, "#fff6d0", far); } }
    for (const a of [-0.8, 0.8]) for (const k of [-1, 1]) if (eyeZ * k > 0.82) wheel(a, k, true);
    CAB.forEach((p, i) => { if (i === CAB.length - 1) return; const q = CAB[i + 1], a = cabWide(p[1]), b = cabWide(q[1]); face([[p[0], p[1], -a], [q[0], q[1], -b], [q[0], q[1], b], [p[0], p[1], a]], paint); }); for (const k of [-1, 1]) if (eyeZ * k > 0.6) { fill(CAB.map((p) => v(p[0], p[1], k * cabWide(p[1]))), tone(paint, lightOf(-s * k * 0.95, 0.25, c * k * 0.95), far), 0.8); for (const [m, n] of [[-0.86, -0.2], [-0.12, 0.6]]) { const y0 = 1, y1 = 1.36, p = (a, y) => v(Math.max(cabAt(y, -1) + 0.1, Math.min(cabAt(y, 1) - 0.1, a)), y, k * (cabWide(y) + 0.012)); fill([p(m, y0), p(n, y0), p(n, 1.2), p(n, y1), p(m, y1), p(m, 1.2)], tone("#2b3f50", 1, far)); fill([p(m, 1.22), p(n, 1.22), p(n, y1), p(m, y1)], tone("#6f93ab", 1, far)); } }
    for (const end of [-1, 1]) { const a = cabAt(1, end), sees = end < 0 ? eyeX < a : eyeX > a; if (!sees) continue; const y = [1, 1.12, 1.24, 1.36], strip = (i, color) => { const p = (Y, k) => v(cabAt(Y, end) + end * 0.012, Y, k * (cabWide(Y) - 0.09)); fill([p(y[i], -1), p(y[i], 1), p(y[i + 1], 1), p(y[i + 1], -1)], tone(color, 1, far), 0.8); }; strip(0, "#24323f"); strip(1, "#2f4353"); strip(2, "#5d8099"); }
    if (sign) { const T = 1.5, U = 1.82, L = sign.half, a = -0.25, b = 0.02, q = (f, k) => [v(f, T + 0.02, k * (L - 0.02)), v(f, T + 0.02, -k * (L - 0.02)), v(f, U - 0.02, -k * (L - 0.02)), v(f, U - 0.02, k * (L - 0.02))]; if (face([[a, T, -L], [a, T, L], [a, U, L], [a, U, -L]], sign.dark)) paste(sign.img, q(a - 0.01, -1), far); if (face([[b, T, L], [b, T, -L], [b, U, -L], [b, U, L]], sign.dark)) paste(sign.img, q(b + 0.01, 1), far); for (const k of [-1, 1]) if (eyeZ * k > L) fill([v(a, T, k * L), v(b, T, k * L), v(b, U, k * L), v(a, U, k * L)], sign.dark); if (cy > U) fill([v(a, U, -L), v(b, U, -L), v(b, U, L), v(a, U, L)], sign.light); } };

  /** Things that stand up, from far to near. */
  let list = [];
  return {
    g, see, deep, sx, sy, shows, fill, ground, box, part, line, ball, paste, tube, mark, slab, needle, tree, drive,
    get focal() { return focal; }, get far() { return FAR; }, get ready() { return ready; }, get ratio() { return ratio; },
    /** A new picture. False while the canvas has no size. Otherwise how many seconds went by, but at least a sliver. */
    start(now) {
      const a = canvas.clientWidth, b = canvas.clientHeight; if (!a || !b) return 0; const dt = Math.min(0.1, Math.max(0, (now - last) / 1000)); last = now; frames++;
      if (frames > 12 && dt > 0) { slow = slow * 0.92 + dt * 0.08; if (slow > 0.034 && ratio > 0.75) { ratio = Math.max(0.75, ratio * 0.8); slow = 0.02; } else if (slow > 0.034 && FAR > 50) { FAR = Math.max(50, FAR * 0.8); slow = 0.02; } }
      W = Math.round(a * ratio); H = Math.round(b * ratio); if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; } g.lineJoin = "round"; return Math.max(1e-6, dt);
    },
    get narrow() { return Math.max(0, Math.min(1, 1.5 - W / H)); },
    /** Puts the camera somewhere and lets it look at a spot. Then paints the sky, the hills and the land. */
    aim([x, y, z], [a, b, c]) {
      cx = x; cy = y; cz = z; const flat = Math.hypot(a - x, c - z) || 1e-6, len = Math.hypot(flat, b - y), lvl = flat / len, cs = (a - x) / flat, sn = (c - z) / flat; dipness = (y - b) / len; yaw = Math.atan2(sn, cs); fx = cs * lvl; fy = -dipness; fz = sn * lvl; rx = -sn; rz = cs; ux = cs * dipness; uy = lvl; uz = sn * dipness; focal = H / 2 / Math.tan((fov * Math.PI) / 360); edge = H / 2 - focal * (dipness / lvl);
      const sky = g.createLinearGradient(0, edge - H * 0.6, 0, edge); sky.addColorStop(0, "#6cc4fb"); sky.addColorStop(1, "#c4ecff"); g.fillStyle = sky; g.fillRect(0, 0, W, H);
      if (edge > 0 && back.naturalWidth) { const w = (focal * Math.PI) / 4, k = yaw / (Math.PI / 4), high = focal * tall; g.globalAlpha = pale; for (let i = Math.floor(k - W / 2 / w); i * w < k * w + W / 2; i++) { const at = W / 2 + (i - k) * w; g.save(); g.translate(i & 1 ? at + w : at, edge - high * 0.86); g.scale(i & 1 ? -1 : 1, 1); g.drawImage(back, 0, 0, back.naturalWidth, back.naturalHeight * 0.8, 0, 0, w + 1, high); g.restore(); } g.globalAlpha = 1; }
      g.fillStyle = land; g.fillRect(0, Math.max(0, edge), W, H);
    },
    /** The land pales towards the sky. */
    haze() { if (edge < -H * 0.2) return; const l = g.createLinearGradient(0, edge, 0, edge + H * 0.16); l.addColorStop(0, "rgba(190,230,250,.95)"); l.addColorStop(1, "rgba(190,230,250,0)"); g.fillStyle = l; g.fillRect(0, edge, W, H * 0.16); },
    /** Something that stands up, so big around. `more` counts it as farther away, and `y` is where its middle is. */
    put(x, z, size, draw, more = 0, y = 1) { if (shows(x, z, size, y)) { const d = Math.hypot(x - cx, z - cz); if (d < FAR) list.push([d + more, () => draw(d)]); } },
    /** Paints all that was put, and says how many things that were. */
    finish() { const all = list.sort((m, n) => n[0] - m[0]); list = []; for (const [, draw] of all) draw(); return all.length; },
  };
}
