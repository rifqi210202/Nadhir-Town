// Memotong gambar kota dari app/public/city/town.webp jadi empat (assets/kota-*.webp) dan menulis letaknya di src/web/kota.json. Di sebagian HP gambar utuhnya terlalu besar untuk satu tekstur.
// Jalankan dari folder apk setiap kali `npm run city` di app dijalankan. Kalau lupa, gedung dan nama di peta APK bergeser: node scripts/kota.mjs
import { writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
const app = new URL("../../app/", import.meta.url).pathname, here = new URL("../", import.meta.url).pathname, sharp = createRequire(app + "package.json")("sharp"), file = app + "public/city/town.webp", { width: w, height: h } = await sharp(file).metadata(), LAP = 4, x = Math.floor(w / 2), y = Math.floor(h / 2);
const pieces = [[0, 0, x + LAP, y + LAP], [x - LAP, 0, w - x + LAP, y + LAP], [0, y - LAP, x + LAP, h - y + LAP], [x - LAP, y - LAP, w - x + LAP, h - y + LAP]], part = (n, of) => +((n / of) * 100).toFixed(4);
const sizes = await Promise.all(pieces.map(async ([left, top, width, height], i) => (await sharp(file).extract({ left, top, width, height }).webp({ quality: 92 }).toFile(`${here}assets/kota-${i >> 1}${i & 1}.webp`)).size));
await writeFile(here + "src/web/kota.json", JSON.stringify(pieces.map(([a, b, c, d]) => [part(a, w), part(b, h), part(c, w), part(d, h)])) + "\n"); console.log(`${w} x ${h}, ${sizes.map((n) => Math.round(n / 1024)).join(", ")} KB`);
