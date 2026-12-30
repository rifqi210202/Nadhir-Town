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
const RING = Array.from({ length: 14 }, (_, i) => [Math.cos((i / 14) * tau), Math.sin((i / 14) * tau)]);
export const card = (text, back, front, W = 512) => { const c = document.createElement("canvas"); c.width = W; c.height = 86; const x = c.getContext("2d"); x.fillStyle = back; x.fillRect(0, 0, W, 86); x.strokeStyle = "#fff"; x.lineWidth = 5; x.strokeRect(6, 6, W - 12, 74); x.fillStyle = front; x.textAlign = "center"; x.textBaseline = "middle"; x.font = '54px "Lilita One", sans-serif'; x.fillText(text, W / 2, 46, W - 52); return c; };


/** @param {HTMLCanvasElement} canvas
 * @param {{ picture: string; fov: number; tall: number; pale: number; land: string; steady?: boolean }} o `steady` keeps the picture as sharp and as deep as it is, however slow the device. The hills far away and how high and clear they are, and the color of the land up to there. */
export function createPen(canvas, { picture, fov, tall, pale, land, steady = false }) {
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

  // The cars. Their many small faces are painted dot by dot, with a note of how near each dot is, and the finished car is laid on the canvas.
  const MOST = 200000, dots = new Uint32Array(MOST), depth = new Float32Array(MOST), bytes = new Uint8ClampedArray(dots.buffer), stage = document.createElement("canvas"), film = stage.getContext("2d"), eyes = new Float32Array(60000);
  /** `shell` is made by shell.js. `sign` is what it carries on its roof: a picture, and the colors of the box behind it. */
  const drive = ({ x, z, h, /** How far a lift holds all of it above the ground. */ up = 0, /** How high the ground is here. */ floor = 0, steer = 0, lean = 0, spin = 0, sign, shell, /** How near what stands around it is, for every dot of a picture of `w` by `h`. The car hides behind that. */ behind }, far) => {
    const c = Math.cos(h), s = Math.sin(h), v = (a, y, b) => see(x + a * c - b * s, y, z + a * s + b * c), eyeX = (cx - x) * c + (cz - z) * s, eyeZ = -(cx - x) * s + (cz - z) * c, { ends: [tail, nose], half, lift, roof } = shell;
    // A soft shadow, and the light of the neon set around it.
    const pool = (more, color, alpha) => { g.globalAlpha = alpha; fill(round((tail + nose) / 2, 0, (nose - tail) / 2 + more, half + more, 4, 24).map(([a, b]) => v(a, floor + 0.01, b)), color); g.globalAlpha = 1; }; if (shell.neon) for (const m of [0.5, 0.38, 0.26, 0.14]) pool(m, shell.neon, 0.22); for (const m of far < 25 ? [0.1, 0.03, -0.05] : [0.03]) pool(m, "#10202e", far < 25 ? 0.13 : 0.3);
    // Every point as the camera sees it.
    const fine = (focal * 2.8) / Math.max(1, far || 6) > 150, hull = fine ? shell.near : shell.far, wheel = fine ? shell.wheel : shell.disc, parts = []; let n = 0, l = 1e9, t = 1e9, r = -1e9, b = -1e9;
    const add = (part, move) => { const from = n, p = part.pos; for (let i = 0; i < p.length; i += 3) { const q = move(p[i], p[i + 1], p[i + 2]), X = x + q[0] * c - q[2] * s - cx, Y = q[1] + floor + up - cy, Z = z + q[0] * s + q[2] * c - cz, d = X * fx + Y * fy + Z * fz, k = d > NEAR ? 1 / d : 0, u = W / 2 + (X * rx + Z * rz) * focal * k, w = H / 2 - (X * ux + Y * uy + Z * uz) * focal * k; eyes[n] = u; eyes[n + 1] = w; eyes[n + 2] = k; n += 3; if (k) { if (u < l) l = u; if (u > r) r = u; if (w < t) t = w; if (w > b) b = w; } } parts.push([part, from]); };
    const q = [0, 0, 0], tip = Math.sin(lean); add(hull, (a, y, d) => { q[0] = a; q[1] = y + lift - d * tip; q[2] = d; return q; });
    const S = Math.sin(spin), C = Math.cos(spin); shell.wheels.forEach((at, i) => { const w = i ? steer : 0, wc = Math.cos(w), ws = Math.sin(w); for (const k of [-1, 1]) add(wheel, (a, y, d) => { const m = a * C - y * S * k, o = d * k; q[0] = at + m * k * wc - o * ws; q[1] = shell.R + a * S * k + y * C; q[2] = k * shell.out + m * k * ws + o * wc; return q; }); });
    l = Math.max(0, Math.floor(l) - 1); t = Math.max(0, Math.floor(t) - 1); r = Math.min(W, Math.ceil(r) + 1); b = Math.min(H, Math.ceil(b) + 1); if (r - l < 2 || b - t < 2) return;
    const K = Math.min(1, Math.sqrt((MOST * 0.98) / ((r - l) * (b - t)))), w = Math.max(1, Math.floor((r - l) * K)), e = Math.max(1, Math.floor((b - t) * K)); dots.fill(0, 0, w * e); depth.fill(0, 0, w * e);
    // The skin that has about as many dots as the car on the screen, and dots in between when the car is larger.
    const size = (focal * K) / (far || Math.hypot(cx - x, cy - 0.6, cz - z)), step = Math.max(0, Math.min(3, Math.round(Math.log2(95 / size)))), skin = shell.skin[step], N = shell.wide >> step, zoom = 1 / (1 << step), smooth = size > 110;
    for (const [part, from] of parts) { const { idx, uv, color } = part; for (let f = 0, o = 0; f < idx.length; f += 3, o++) {
      const A = from + idx[f] * 3, B = from + idx[f + 1] * 3, D = from + idx[f + 2] * 3, ka = eyes[A + 2], kb = eyes[B + 2], kd = eyes[D + 2]; if (!ka || !kb || !kd) continue;
      const ax = (eyes[A] - l) * K, ay = (eyes[A + 1] - t) * K, bx = (eyes[B] - l) * K, by = (eyes[B + 1] - t) * K, dx = (eyes[D] - l) * K, dy = (eyes[D + 1] - t) * K, area = (bx - ax) * (dy - ay) - (by - ay) * (dx - ax); if (Math.abs(area) < 1e-4) continue;
      // From behind you look into the car, where it is dark. Small parts are thin, so they have their color on both sides.
      const back = area > 0 && !color[o]; if (back && from) continue;
      const x0 = Math.max(0, Math.ceil(Math.min(ax, bx, dx) - 0.5)), x1 = Math.min(w - 1, Math.floor(Math.max(ax, bx, dx) - 0.5)), y0 = Math.max(0, Math.ceil(Math.min(ay, by, dy) - 0.5)), y1 = Math.min(e - 1, Math.floor(Math.max(ay, by, dy) - 0.5)); if (x0 > x1 || y0 > y1) continue;
      const m = 1 / area, bX = (dy - ay) * m, bY = -(dx - ax) * m, dX = -(by - ay) * m, dY = (bx - ax) * m, i = o * 6, plain = back ? 0xff0f0e0d : color[o], ua = uv[i] * zoom - 0.5, va = uv[i + 1] * zoom - 0.5, ub = uv[i + 2] * zoom - 0.5 - ua, vb = uv[i + 3] * zoom - 0.5 - va, ud = uv[i + 4] * zoom - 0.5 - ua, vd = uv[i + 5] * zoom - 0.5 - va, uX = ub * bX + ud * dX, vX = vb * bX + vd * dX, zX = (kb - ka) * bX + (kd - ka) * dX;
      for (let Y = y0; Y <= y1; Y++) { let P = (x0 + 0.5 - ax) * bX + (Y + 0.5 - ay) * bY, Q = (x0 + 0.5 - ax) * dX + (Y + 0.5 - ay) * dY, from = x0, to = x1; for (const [val, inc] of [[P, bX], [Q, dX], [1 - P - Q, -bX - dX]]) { if (inc > 1e-9) from = Math.max(from, x0 + Math.ceil((-1e-4 - val) / inc)); else if (inc < -1e-9) to = Math.min(to, x0 + Math.floor((-1e-4 - val) / inc)); else if (val < -1e-4) to = -1; } if (from > to) continue; P += (from - x0) * bX; Q += (from - x0) * dX;
        let U = ua + ub * P + ud * Q, V = va + vb * P + vd * Q, z0 = ka + (kb - ka) * P + (kd - ka) * Q, at = Y * w + from; for (let X = from; X <= to; X++, at++, U += uX, V += vX, z0 += zX) { if (z0 <= depth[at]) continue; depth[at] = z0; if (plain) { dots[at] = plain; continue; }
          if (!smooth) { dots[at] = skin[((V + 0.5) | 0) * N + ((U + 0.5) | 0)]; continue; }
          const ui = U | 0, vi = V | 0, fu = ((U - ui) * 256) | 0, fv = ((V - vi) * 256) | 0, j = vi * N + ui, p = skin[j], q1 = skin[j + 1], q2 = skin[j + N], q3 = skin[j + N + 1], w3 = (fu * fv) >> 8, w1 = fu - w3, w2 = fv - w3, w0 = 256 - fu - fv + w3; dots[at] = 0xff000000 | ((((p & 0xff00ff) * w0 + (q1 & 0xff00ff) * w1 + (q2 & 0xff00ff) * w2 + (q3 & 0xff00ff) * w3) >>> 8) & 0xff00ff) | ((((p >>> 8) & 255) * w0 + ((q1 >>> 8) & 255) * w1 + ((q2 >>> 8) & 255) * w2 + ((q3 >>> 8) & 255) * w3) & 0xff00); } } } }
    if (behind) for (let Y = 0, at = 0; Y < e; Y++) { const row = Math.min(behind.h - 1, (((t + (Y + 0.5) / K) / H) * behind.h) | 0) * behind.w; for (let X = 0; X < w; X++, at++) if (dots[at] && behind.near[row + Math.min(behind.w - 1, (((l + (X + 0.5) / K) / W) * behind.w) | 0)] > depth[at] * 1.004) dots[at] = 0; }
    const fog = Math.max(0, Math.min(12, ((far - 42) / 75) * 12)) / 14; if (fog) for (let i = 0; i < w * e; i++) if (dots[i]) for (let k = 0; k < 3; k++) bytes[i * 4 + k] += (SKY[k] - bytes[i * 4 + k]) * fog;
    if (stage.width < w) stage.width = w; if (stage.height < e) stage.height = e; film.putImageData(new ImageData(bytes.subarray(0, w * e * 4), w, e), 0, 0); g.drawImage(stage, 0, 0, w, e, l, t, w / K, e / K);
    if (sign) { const T = roof + lift, U = T + 0.32, L = sign.half, a = -0.3, d = -0.06, q = (f, k) => [v(f, T + 0.02, k * (L - 0.02)), v(f, T + 0.02, -k * (L - 0.02)), v(f, U - 0.02, -k * (L - 0.02)), v(f, U - 0.02, k * (L - 0.02))], end = (f, k) => { fill([v(f, T, -L), v(f, T, L), v(f, U, L), v(f, U, -L)], sign.dark); paste(sign.img, q(f + k * 0.01, k), far); }; if (eyeX < a) end(a, -1); if (eyeX > d) end(d, 1); for (const k of [-1, 1]) if (eyeZ * k > L) fill([v(a, T, k * L), v(d, T, k * L), v(d, U, k * L), v(a, U, k * L)], sign.dark); if (cy > U) fill([v(a, U, -L), v(d, U, -L), v(d, U, L), v(a, U, L)], sign.light); } };

  /** Things that stand up, from far to near. */
  let list = [];
  return {
    g, see, deep, sx, sy, shows, fill, ground, box, part, line, ball, paste, tube, mark, slab, needle, tree, drive,
    get focal() { return focal; }, get far() { return FAR; }, get ready() { return ready; }, get ratio() { return ratio; },
    /** A new picture. False while the canvas has no size. Otherwise how many seconds went by, but at least a sliver. */
    start(now) {
      const a = canvas.clientWidth, b = canvas.clientHeight; if (!a || !b) return 0; const dt = Math.min(0.1, Math.max(0, (now - last) / 1000)); last = now; frames++;
      if (!steady && frames > 12 && dt > 0) { slow = slow * 0.92 + dt * 0.08; if (slow > 0.034 && ratio > 0.75) { ratio = Math.max(0.75, ratio * 0.8); slow = 0.02; } else if (slow > 0.034 && FAR > 50) { FAR = Math.max(50, FAR * 0.8); slow = 0.02; } }
      W = Math.round(a * ratio); H = Math.round(b * ratio); if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; } g.lineJoin = "round"; return Math.max(1e-6, dt);
    },
    get narrow() { return Math.max(0, Math.min(1, 1.5 - W / H)); },
    /** Puts the camera somewhere and lets it look at a spot. Then paints the sky, the hills and the land. */
    aim([x, y, z], [a, b, c], /** How wide the lens is, when it is not the usual one. */ wide = fov) {
      cx = x; cy = y; cz = z; const flat = Math.hypot(a - x, c - z) || 1e-6, len = Math.hypot(flat, b - y), lvl = flat / len, cs = (a - x) / flat, sn = (c - z) / flat; dipness = (y - b) / len; yaw = Math.atan2(sn, cs); fx = cs * lvl; fy = -dipness; fz = sn * lvl; rx = -sn; rz = cs; ux = cs * dipness; uy = lvl; uz = sn * dipness; focal = H / 2 / Math.tan((wide * Math.PI) / 360); edge = H / 2 - focal * (dipness / lvl);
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
