// Hitungan bentuk 3D yang sama persis dengan three.js, tetapi langsung di atas deretan angkanya. Cara aslinya membuat jutaan pemanggilan kecil, dan di Hermes satu mobil bisa menahan layar beberapa detik.
import { BufferAttribute, BufferGeometry } from "three";
const A = BufferAttribute.prototype as any, G = BufferGeometry.prototype as any, plain = (a: any) => a?.isBufferAttribute && !a.isInterleavedBufferAttribute && !a.normalized && a.itemSize === 3 && a.array instanceof Float32Array;
const move = A.applyMatrix4, turn = A.applyNormalMatrix, normals = G.computeVertexNormals, unit = G.normalizeNormals;
A.applyMatrix4 = function (m: any) {
  if (!plain(this)) return move.call(this, m); const q = this.array, [a, b, c, d, e, f, g, h, i, j, k, l, n, o, p, r] = m.elements;
  for (let t = 0, end = this.count * 3; t < end; t += 3) { const x = q[t], y = q[t + 1], z = q[t + 2], w = 1 / (d * x + h * y + l * z + r); q[t] = (a * x + e * y + i * z + n) * w; q[t + 1] = (b * x + f * y + j * z + o) * w; q[t + 2] = (c * x + g * y + k * z + p) * w; }
  return this;
};
const even = (q: Float32Array, end: number) => { for (let t = 0; t < end; t += 3) { const x = q[t], y = q[t + 1], z = q[t + 2], s = 1 / (Math.sqrt(x * x + y * y + z * z) || 1); q[t] = x * s; q[t + 1] = y * s; q[t + 2] = z * s; } };
A.applyNormalMatrix = function (m: any) {
  if (!plain(this)) return turn.call(this, m); const q = this.array, [a, b, c, d, e, f, g, h, i] = m.elements;
  for (let t = 0, end = this.count * 3; t < end; t += 3) { const x = q[t], y = q[t + 1], z = q[t + 2], u = a * x + d * y + g * z, v = b * x + e * y + h * z, w = c * x + f * y + i * z, s = 1 / (Math.sqrt(u * u + v * v + w * w) || 1); q[t] = u * s; q[t + 1] = v * s; q[t + 2] = w * s; }
  return this;
};
G.normalizeNormals = function () { const n = this.attributes.normal; if (!plain(n)) return unit.call(this); even(n.array, n.count * 3); };
G.computeVertexNormals = function () {
  const pos = this.getAttribute("position"), index = this.index; if (!plain(pos)) return normals.call(this); let n = this.getAttribute("normal");
  if (n === undefined || n.count !== pos.count) { n = new BufferAttribute(new Float32Array(pos.count * 3), 3); this.setAttribute("normal", n); } else if (!plain(n)) return normals.call(this); else n.array.fill(0, 0, n.count * 3);
  const p = pos.array, q = n.array, list = index?.array, end = index ? index.count : pos.count;
  for (let t = 0; t < end; t += 3) {
    const a = (list ? list[t] : t) * 3, b = (list ? list[t + 1] : t + 1) * 3, c = (list ? list[t + 2] : t + 2) * 3, bx = p[b], by = p[b + 1], bz = p[b + 2];
    const ux = p[c] - bx, uy = p[c + 1] - by, uz = p[c + 2] - bz, vx = p[a] - bx, vy = p[a + 1] - by, vz = p[a + 2] - bz, x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
    if (list) { q[a] += x; q[a + 1] += y; q[a + 2] += z; q[b] += x; q[b + 1] += y; q[b + 2] += z; q[c] += x; q[c + 1] += y; q[c + 2] += z; } else { q[a] = q[b] = q[c] = x; q[a + 1] = q[b + 1] = q[c + 1] = y; q[a + 2] = q[b + 2] = q[c + 2] = z; }
  }
  even(q, n.count * 3); n.needsUpdate = true;
};
