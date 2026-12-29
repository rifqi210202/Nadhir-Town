// The building blocks of the town: soft boxes, round parts, roofs and leaves, all collected in one mesh per block with a color on every corner.
// A tile of the map is one unit. x runs to the lower right, y to the lower left and z up, like everywhere on the map.
import * as THREE from "three";
export const random = (seed) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const tint = new Map(), rgb = (c) => { let v = tint.get(c); if (!v) { const k = new THREE.Color(c); v = [k.r, k.g, k.b]; tint.set(c, v); } return v; };
export const mix = (a, b, t) => `#${new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString()}`;
const ico = new THREE.IcosahedronGeometry(1, 2).toNonIndexed(), leaf = ico.attributes.position.array;

export class Bag {
  p = []; n = []; c = []; ox = 0; oy = 0; oz = 0; k = 1; turn = 0;
  /** Everything drawn in `f` stands around this point, turned by quarters and k times as large. */
  at(x, y, f, turn = 0, k = 1, z = 0) { const old = [this.ox, this.oy, this.oz, this.k, this.turn], [X, Y] = this.spin(x, y); this.ox += X * this.k; this.oy += Y * this.k; this.oz += z * this.k; this.k *= k; this.turn += turn; f(this); [this.ox, this.oy, this.oz, this.k, this.turn] = old; return this; }
  spin(x, y) { const a = (this.turn * Math.PI) / 2, s = Math.sin(a), q = Math.cos(a); return [x * q - y * s, x * s + y * q]; }
  /** One triangle. Corners are given in tiles; the side that shows is the one its normal points to. */
  tri(a, b, d, na, nb, nd, c, shade = [1, 1, 1]) {
    const v = [a, b, d], m = [na, nb ?? na, nd ?? na], k = rgb(c), u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
    // In three.js y is up and z is the y of the map, which mirrors the turn of the corners.
    const cross = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], out = cross[0] * na[0] + cross[1] * na[1] + cross[2] * na[2] > 0, order = out ? [0, 2, 1] : [0, 1, 2];
    for (const i of order) { const [x, y] = this.spin(v[i][0], v[i][1]), [nx, ny] = this.spin(m[i][0], m[i][1]); this.p.push(this.ox + x * this.k, this.oz + v[i][2] * this.k, this.oy + y * this.k); this.n.push(nx, m[i][2], ny); this.c.push(k[0] * shade[i], k[1] * shade[i], k[2] * shade[i]); }
  }
  quad(a, b, d, e, n, c, s = [1, 1, 1, 1]) { this.tri(a, b, d, n, n, n, c, [s[0], s[1], s[2]]); this.tri(a, d, e, n, n, n, c, [s[0], s[2], s[3]]); }
  /** A box with soft edges. */
  box(x, y, z, w, d, h, c, soft = 0.035) {
    const r = Math.min(soft, w / 3, d / 3, h / 3), X = [x, x + w], Y = [y, y + d], Z = [z, z + h];
    const at = (i, j, k, face) => { const g = (v, side, on) => v[side] + (on ? 0 : side ? -r : r); return [g(X, i, face === 0), g(Y, j, face === 1), g(Z, k, face === 2)]; };
    const N = (i, j, k) => [i ? 1 : -1, j ? 1 : -1, k ? 1 : -1], low = 0.9;
    for (const s of [0, 1]) {
      const f = (face, n, q, shade) => this.quad(...q.map((v) => at(...v, face)), n, c, shade);
      f(0, [s ? 1 : -1, 0, 0], [[s, 0, 0], [s, 1, 0], [s, 1, 1], [s, 0, 1]], [low, low, 1, 1]); f(1, [0, s ? 1 : -1, 0], [[0, s, 0], [1, s, 0], [1, s, 1], [0, s, 1]], [low, low, 1, 1]); if (s) f(2, [0, 0, 1], [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]]);
    }
    if (r < 0.004) return this;
    const e = (a, b, d, q, n) => this.quad(a, b, d, q, n, c, [1.06, 1.06, 1.06, 1.06]), H = Math.SQRT1_2;
    for (const i of [0, 1]) for (const j of [0, 1]) { const n = N(i, j, 1); e(at(i, j, 0, 0), at(i, j, 1, 0), at(i, j, 1, 1), at(i, j, 0, 1), [n[0] * H, n[1] * H, 0]); this.tri(at(i, j, 1, 0), at(i, j, 1, 1), at(i, j, 1, 2), [n[0] * 0.58, n[1] * 0.58, 0.58], null, null, c, [1.06, 1.06, 1.06]); }
    for (const i of [0, 1]) { e(at(i, 0, 1, 0), at(i, 1, 1, 0), at(i, 1, 1, 2), at(i, 0, 1, 2), [i ? H : -H, 0, H]); e(at(0, i, 1, 1), at(1, i, 1, 1), at(1, i, 1, 2), at(0, i, 1, 2), [0, i ? H : -H, H]); }
    return this;
  }
  /** Flat paint on the ground or on a roof. */
  flat(x, y, w, d, c, z = 0) { this.quad([x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z], [0, 0, 1], c); return this; }
  /** A round part. `top` is how wide its top is, compared to its foot. */
  can(x, y, z, r, h, c, top = 1, n = 28) {
    const R = r * top, slope = (r - R) / h, l = Math.hypot(1, slope), at = (i) => { const a = (i / n) * Math.PI * 2; return [Math.cos(a), Math.sin(a)]; };
    for (let i = 0; i < n; i++) { const [a, b] = at(i), [d, e] = at(i + 1), na = [a / l, b / l, slope / l], nb = [d / l, e / l, slope / l], A = [x + a * r, y + b * r, z], B = [x + d * r, y + e * r, z], C = [x + d * R, y + e * R, z + h], D = [x + a * R, y + b * R, z + h]; this.tri(A, B, C, na, nb, nb, c, [0.9, 0.9, 1]); this.tri(A, C, D, na, nb, na, c, [0.9, 1, 1]); this.tri([x, y, z + h], D, C, [0, 0, 1], null, null, c); }
    return this;
  }
  /** Half a ball, or a whole one. */
  ball(x, y, z, r, c, tall = 1, half = false) { for (let i = 0; i < leaf.length; i += 9) { const v = [0, 3, 6].map((k) => [leaf[i + k], leaf[i + k + 2], leaf[i + k + 1]]); if (half && Math.max(v[0][2], v[1][2], v[2][2]) <= 0.02) continue; this.tri(...v.map((q) => [x + q[0] * r, y + q[1] * r, z + q[2] * r * tall]), ...v, c, v.map((q) => 0.88 + 0.14 * q[2])); } return this; }
  /** Leaves: a ball with bumps, darker below. */
  bush(x, y, z, r, c, seed = 1, tall = 0.9) {
    const wave = (q) => 1 + 0.11 * Math.sin(q[0] * 5.1 + seed) * Math.sin(q[1] * 4.7 + seed * 2.3) + 0.07 * Math.sin(q[2] * 9 + seed * 1.7 + q[0] * 6);
    for (let i = 0; i < leaf.length; i += 9) { const v = [0, 3, 6].map((k) => [leaf[i + k], leaf[i + k + 2], leaf[i + k + 1]]), q = v.map((w) => { const f = wave(w) * r; return [x + w[0] * f, y + w[1] * f, z + w[2] * f * tall]; }), u = [q[1][0] - q[0][0], q[1][1] - q[0][1], q[1][2] - q[0][2]], w = [q[2][0] - q[0][0], q[2][1] - q[0][1], q[2][2] - q[0][2]]; let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; const l = Math.hypot(...n) || 1, dot = n[0] * v[0][0] + n[1] * v[0][1] + n[2] * v[0][2]; n = n.map((a) => (a / l) * Math.sign(dot || 1)); const m = v.map((a) => { const b = a.map((t, i) => t * 0.6 + n[i] * 0.4), l = Math.hypot(...b); return b.map((t) => t / l); }); this.tri(...q, ...m, c, v.map((a) => 0.82 + 0.24 * (a[2] * 0.5 + 0.5))); }
    return this;
  }
  /** A roof with two slopes. The ridge runs along x or along y. `wall` fills the gables. */
  gable(x, y, z, w, d, h, c, along = "x", wall = null, rows = true) {
    if (along === "y") return this.at(x + w, y, (b) => b.gable(0, 0, z, d, w, h, c, "x", wall, rows), 1);
    const m = y + d / 2, l = Math.hypot(d / 2, h), n1 = [0, -h / l, d / 2 / l], n2 = [0, h / l, d / 2 / l], t = 0.07;
    for (const [a, n] of [[y, n1], [y + d, n2]]) {
      const steps = rows ? Math.max(3, Math.round(l / 0.2)) : 1;
      for (let i = 0; i < steps; i++) { const f = i / steps, g = (i + 1) / steps, up = rows ? 0.035 : 0, p = (k, e) => [a + (m - a) * k, z + h * k + e], [ya, za] = p(f, up + t), [yb, zb] = p(g, t), s = 0.94 + 0.08 * (i % 2); this.quad([x, ya, za], [x + w, ya, za], [x + w, yb, zb], [x, yb, zb], n, c, [s, s, s, s]); this.quad([x, ya, za], [x + w, ya, za], [x + w, ya, za - up - (i ? 0 : t)], [x, ya, za - up - (i ? 0 : t)], [0, a === y ? -1 : 1, 0], c, [0.72, 0.72, 0.72, 0.72]); }
    }
    for (const [a, s] of [[x, -1], [x + w, 1]]) { this.quad([a, y, z], [a, m, z + h], [a, m, z + h + t], [a, y, z + t], [s, 0, 0], c, [0.8, 0.8, 0.8, 0.8]); this.quad([a, y + d, z], [a, m, z + h], [a, m, z + h + t], [a, y + d, z + t], [s, 0, 0], c, [0.8, 0.8, 0.8, 0.8]); if (wall) { const q = a - s * 0.14; this.tri([q, y + 0.1, z], [q, y + d - 0.1, z], [q, m, z + h - 0.03], [s, 0, 0], null, null, wall); } }
    this.box(x - 0.02, m - 0.05, z + h + t - 0.03, w + 0.04, 0.1, 0.07, mix(c, "#000000", 0.18), 0.02); return this;
  }
  /** A roof with four slopes, in rows of tiles. `top` is how much of it stays flat. */
  hip(x, y, z, w, d, h, c, top = 0.12) {
    const steps = Math.max(3, Math.round(Math.hypot(Math.min(w, d) / 2, h) / 0.2));
    for (let i = 0; i < steps; i++) { const f = (i / steps) * (1 - top), g = ((i + 1) / steps) * (1 - top), q = Math.min(w, d) / 2, a = f * q, b = g * q, za = z + (i / steps) * h + 0.035, zb = z + ((i + 1) / steps) * h, s = 0.94 + 0.08 * (i % 2), S = [s, s, s, s], D = [0.7, 0.7, 0.7, 0.7], l = Math.hypot(q, h), u = h / l, v = q / l;
      const ring = [[x + a, y + a, x + w - a, y + a, x + w - b, y + b, x + b, y + b, 0, -1], [x + w - a, y + a, x + w - a, y + d - a, x + w - b, y + d - b, x + w - b, y + b, 1, 0], [x + w - a, y + d - a, x + a, y + d - a, x + b, y + d - b, x + w - b, y + d - b, 0, 1], [x + a, y + d - a, x + a, y + a, x + b, y + b, x + b, y + d - b, -1, 0]];
      for (const r of ring) { this.quad([r[0], r[1], za], [r[2], r[3], za], [r[4], r[5], zb], [r[6], r[7], zb], [r[8] * u, r[9] * u, v], c, S); this.quad([r[0], r[1], za], [r[2], r[3], za], [r[2], r[3], za - (i ? 0.035 : 0.1)], [r[0], r[1], za - (i ? 0.035 : 0.1)], [r[8], r[9], 0], c, D); } }
    const e = (Math.min(w, d) / 2) * (1 - top); this.flat(x + e, y + e, w - 2 * e, d - 2 * e, c, z + h); return this;
  }
  /** A stick between two points. */
  stick(a, b, r, c, n = 6) { const d = b.map((v, i) => v - a[i]), l = Math.hypot(...d), u = d.map((v) => v / l), s = Math.abs(u[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1], x = [u[1] * s[2] - u[2] * s[1], u[2] * s[0] - u[0] * s[2], u[0] * s[1] - u[1] * s[0]], lx = Math.hypot(...x), X = x.map((v) => v / lx), Y = [u[1] * X[2] - u[2] * X[1], u[2] * X[0] - u[0] * X[2], u[0] * X[1] - u[1] * X[0]], at = (i) => { const t = (i / n) * Math.PI * 2; return X.map((v, k) => v * Math.cos(t) + Y[k] * Math.sin(t)); }; for (let i = 0; i < n; i++) { const p = at(i), q = at(i + 1), P = (o, m) => o.map((v, k) => v + m[k] * r); this.tri(P(a, p), P(a, q), P(b, q), p, q, q, c); this.tri(P(a, p), P(b, q), P(b, p), p, q, p, c); } return this; }
  mesh(material) { const g = new THREE.BufferGeometry(); for (const [name, list] of [["position", this.p], ["normal", this.n], ["color", this.c]]) g.setAttribute(name, new THREE.Float32BufferAttribute(list, 3)); const m = new THREE.Mesh(g, material); m.castShadow = m.receiveShadow = true; return m; }
}
