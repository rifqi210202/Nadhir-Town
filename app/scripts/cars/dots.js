// Paints faces dot by dot, with a note of how near each dot is, so nothing shows through anything else. For a browser whose graphics card will not help: see the soft.js of the dealer and of the motor show.
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), NEAR = 0.4;
const srgb = (v) => 255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.min(1, v) ** (1 / 2.4) - 0.055);
/** The faces of a bag with their color in the light of live.js. `light` is where the sun comes from, and how strong and in which colors it and the sky shine.
 * @param {import("../city/kit.js").Bag} bag @param {{ sun: number[]; warm: number[]; sky: number[]; land: number[]; high?: number; all?: number }} light */
export function bake(bag, { sun: SUN, warm, sky, land, high = 2.3, all = 1.9 }) {
  const n = bag.p.length / 9, color = new Uint8Array(n * 3), p = new Float32Array(bag.p), nx = bag.n, c = bag.c;
  for (let i = 0; i < n; i++) { const o = i * 9, m = [0, 1, 2].map((k) => (nx[o + k] + nx[o + 3 + k] + nx[o + 6 + k]) / 3), l = Math.hypot(...m) || 1, sun = (high * Math.max(0, (m[0] * SUN[0] + m[1] * SUN[1] + m[2] * SUN[2]) / l)) / Math.PI, up = 0.5 + m[1] / l / 2; for (let k = 0; k < 3; k++) color[i * 3 + k] = Math.min(255, srgb(((c[o + k] + c[o + 3 + k] + c[o + 6 + k]) / 3) * (sun * warm[k] + (all * (sky[k] * up + land[k] * (1 - up))) / Math.PI))); }
  return { n, p, color, eyes: new Float32Array(n * 9) };
}
/** Puts a thing in its place while it is painted: where it stands and how it is turned. `tilt` turns it first around its own shoulder at `ox` and `oy`, and `side` lifts it to the side. */
export const turnedBy = (x, y, z, a, tilt = 0, ox = 0, oy = 0) => { const c = Math.cos(a), s = Math.sin(a), tc = Math.cos(tilt), ts = Math.sin(tilt); return (px, py, pz, v) => { const qy = py * tc - pz * ts + oy, qz = py * ts + pz * tc, qx = px + ox; v[0] = x + qx * c + qz * s; v[1] = y + qy; v[2] = z - qx * s + qz * c; }; };
/** A picture made of dots. `haze` is the color far away, and `mist` from where to where it comes in. */
export function createDots({ haze: HAZE, mist: [clear, deep] }) {
  const film = document.createElement("canvas"), paint = film.getContext("2d"); let image = null, dots = null, near = null, w = 0, h = 0;
  /** Paints faces into the dots. `move` puts something that moves in its place. */
  const faces = (cam, { n, p, color, eyes }, move) => {
    const { at: [ex, ey, ez], f, r, u, focal } = cam, cx = w / 2, cy = h / 2, v = [0, 0, 0];
    for (let i = 0; i < n * 9; i += 3) { let x = p[i], y = p[i + 1], z = p[i + 2]; if (move) { move(x, y, z, v); [x, y, z] = v; } x -= ex; y -= ey; z -= ez; eyes[i] = x * r[0] + z * r[2]; eyes[i + 1] = x * u[0] + y * u[1] + z * u[2]; eyes[i + 2] = x * f[0] + y * f[1] + z * f[2]; }
    const flat = (ax, ay, ka, bx, by, kb, dx, dy, kd, rgb, k) => {
      const area = (bx - ax) * (dy - ay) - (by - ay) * (dx - ax); if (Math.abs(area) < 1e-6) return; const y0 = Math.max(0, Math.ceil(Math.min(ay, by, dy) - 0.5)), y1 = Math.min(h - 1, Math.floor(Math.max(ay, by, dy) - 0.5)); if (y0 > y1) return; const x0 = Math.max(0, Math.ceil(Math.min(ax, bx, dx) - 0.5)), x1 = Math.min(w - 1, Math.floor(Math.max(ax, bx, dx) - 0.5)); if (x0 > x1) return;
      const m = 1 / area, bX = (dy - ay) * m, bY = -(dx - ax) * m, dX = -(by - ay) * m, dY = (bx - ax) * m, zX = (kb - ka) * bX + (kd - ka) * dX, far = 3 / (ka + kb + kd), fog = clamp((far - clear) / (deep - clear), 0, 1), c = 0xff000000 | ((rgb[k + 2] + (HAZE[2] - rgb[k + 2]) * fog) << 16) | ((rgb[k + 1] + (HAZE[1] - rgb[k + 1]) * fog) << 8) | (rgb[k] + (HAZE[0] - rgb[k]) * fog);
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
  return {
    faces, get near() { return near; }, get w() { return w; }, get h() { return h; },
    /** A new empty picture, seen from `at` towards `look`. At most `most` dots. Gives the camera for `faces`. */
    start(W, H, most, at, look, fov) {
      const k = Math.min(1, Math.sqrt(most / (W * H))), a = Math.max(1, Math.round(W * k)), b = Math.max(1, Math.round(H * k)); if (a !== w || b !== h) { w = a; h = b; film.width = w; film.height = h; image = paint.createImageData(w, h); dots = new Uint32Array(image.data.buffer); near = new Float32Array(w * h); } dots.fill(0); near.fill(0);
      const d = look.map((v, i) => v - at[i]), l = Math.hypot(...d), f = d.map((v) => v / l), flat = Math.hypot(f[0], f[2]), r = [-f[2] / flat, 0, f[0] / flat]; return { at, f, r, u: [(-f[0] * f[1]) / flat, flat, (-f[2] * f[1]) / flat], focal: h / 2 / Math.tan((fov * Math.PI) / 360) };
    },
    /** Puts the picture on a canvas of `W` by `H`. */
    show(g, W, H) { paint.putImageData(image, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(film, 0, 0, W, H); },
    /** Whether something stands in front of a spot. @param {ReturnType<typeof import("./pen.js")["createPen"]>} pen */
    hidden(pen, p, W, H) { const e = pen.see(...p); if (e[2] < 1) return true; const X = Math.floor((pen.sx(e) / W) * w), Y = Math.floor((pen.sy(e) / H) * h); return X >= 0 && Y >= 0 && X < w && Y < h && near[Y * w + X] > 1.03 / e[2]; },
  };
}
