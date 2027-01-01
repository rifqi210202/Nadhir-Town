// Hitungan three.js yang paling sering dipakai saat membentuk mobil, ditulis tanpa objek perantara. Hasilnya sama persis, hanya lebih cepat di mesin JavaScript Android.
import { BufferAttribute, BufferGeometry } from "three";

const plain = (a) => a.isInterleavedBufferAttribute !== true && a.normalized !== true && a.array instanceof Float32Array && a.itemSize === 3;
function unit(a) { for (let i = 0, n = a.length; i < n; i += 3) { const x = a[i], y = a[i + 1], z = a[i + 2], l = Math.sqrt(x * x + y * y + z * z) || 1, k = 1 / l; a[i] = x * k; a[i + 1] = y * k; a[i + 2] = z * k; } }
const old = { normals: BufferGeometry.prototype.computeVertexNormals, flat: BufferGeometry.prototype.normalizeNormals, m4: BufferAttribute.prototype.applyMatrix4, nm: BufferAttribute.prototype.applyNormalMatrix };

BufferGeometry.prototype.normalizeNormals = function () { const n = this.attributes.normal; if (!plain(n)) return old.flat.call(this); unit(n.array); };
BufferGeometry.prototype.computeVertexNormals = function () {
  const at = this.getAttribute("position"), index = this.index; if (at === undefined) return; if (!plain(at) || (index && index.normalized)) return old.normals.call(this);
  let normal = this.getAttribute("normal"); if (normal === undefined || normal.count !== at.count) { normal = new BufferAttribute(new Float32Array(at.count * 3), 3); this.setAttribute("normal", normal); } else if (!plain(normal)) return old.normals.call(this); else normal.array.fill(0);
  const p = at.array, o = normal.array, ix = index ? index.array : null, n = index ? index.count : at.count;
  for (let i = 0; i < n; i += 3) {
    const a = (ix ? ix[i] : i) * 3, b = (ix ? ix[i + 1] : i + 1) * 3, c = (ix ? ix[i + 2] : i + 2) * 3, bx = p[b], by = p[b + 1], bz = p[b + 2];
    const cx = p[c] - bx, cy = p[c + 1] - by, cz = p[c + 2] - bz, ax = p[a] - bx, ay = p[a + 1] - by, az = p[a + 2] - bz, x = cy * az - cz * ay, y = cz * ax - cx * az, z = cx * ay - cy * ax;
    if (ix) { o[a] += x; o[a + 1] += y; o[a + 2] += z; o[b] += x; o[b + 1] += y; o[b + 2] += z; o[c] += x; o[c + 1] += y; o[c + 2] += z; } else { o[a] = o[b] = o[c] = x; o[a + 1] = o[b + 1] = o[c + 1] = y; o[a + 2] = o[b + 2] = o[c + 2] = z; }
  }
  unit(o); normal.needsUpdate = true;
};
BufferAttribute.prototype.applyMatrix4 = function (m) {
  if (!plain(this)) return old.m4.call(this, m); const e = m.elements, a = this.array, e0 = e[0], e1 = e[1], e2 = e[2], e3 = e[3], e4 = e[4], e5 = e[5], e6 = e[6], e7 = e[7], e8 = e[8], e9 = e[9], e10 = e[10], e11 = e[11], e12 = e[12], e13 = e[13], e14 = e[14], e15 = e[15];
  for (let i = 0, n = a.length; i < n; i += 3) { const x = a[i], y = a[i + 1], z = a[i + 2], w = 1 / (e3 * x + e7 * y + e11 * z + e15); a[i] = (e0 * x + e4 * y + e8 * z + e12) * w; a[i + 1] = (e1 * x + e5 * y + e9 * z + e13) * w; a[i + 2] = (e2 * x + e6 * y + e10 * z + e14) * w; }
  return this;
};
BufferAttribute.prototype.applyNormalMatrix = function (m) {
  if (!plain(this)) return old.nm.call(this, m); const e = m.elements, a = this.array, e0 = e[0], e1 = e[1], e2 = e[2], e3 = e[3], e4 = e[4], e5 = e[5], e6 = e[6], e7 = e[7], e8 = e[8];
  for (let i = 0, n = a.length; i < n; i += 3) { const x = a[i], y = a[i + 1], z = a[i + 2], p = e0 * x + e3 * y + e6 * z, q = e1 * x + e4 * y + e7 * z, r = e2 * x + e5 * y + e8 * z, k = 1 / (Math.sqrt(p * p + q * q + r * r) || 1); a[i] = p * k; a[i + 1] = q * k; a[i + 2] = r * k; }
  return this;
};
