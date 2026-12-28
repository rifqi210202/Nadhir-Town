// Menulis src/assets.ts dan src/tokens.ts dari folder app dan replica. Jalankan ulang setiap gambar, suara, atau warna berubah.
// Metro hanya menerima require() dengan alamat tetap, jadi daftarnya harus ditulis satu per satu. Jangan mengedit hasilnya.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";

const root = new URL("../../", import.meta.url), src = new URL("../src/", import.meta.url);
const list = (dir, end) => readdirSync(new URL(`app/public/${dir}/`, root)).filter((f) => f.endsWith(end)).sort();
const table = (name, dir, end) => `export const ${name}: Record<string, number> = {\n${list(dir, end).map((f) => `  "${f.slice(0, -end.length)}": require("../../app/public/${dir}/${f}"),`).join("\n")}\n};`;
writeFileSync(new URL("assets.ts", src), `// Dibuat oleh scripts/siapkan.mjs. Jangan diedit.\n/** Nama lembar dari carLayers(), misalnya "toyota-ae86-show". */\n${table("cars", "cars", ".webp")}\n/** Truk derek dan jalannya: "trucks" dan "street". Letaknya di ui/tow-sheet.json. */\n${table("tow", "tow", ".webp")}\n/** Rakit mesin: "parts" dan "engines". Urutan kolom dan barisnya di ui/bench-3d.tsx. */\n${table("bench", "bench", ".webp")}\n/** Kota mode cerita dan balapan: <tempat>-card, -wide, -back, -road. */\n${table("towns", "story", ".webp")}\n${table("sounds", "sound", ".mp3")}\n`);

const t = JSON.parse(readFileSync(new URL("replica/design/tokens.json", root), "utf8")), name = (k) => k.replace(/-(\w)/g, (_, c) => c.toUpperCase());
writeFileSync(new URL("tokens.ts", src), `// Dibuat oleh scripts/siapkan.mjs dari replica/design/tokens.json. Jangan diedit.\nexport const color = {\n${Object.entries(t.color).map(([k, v]) => `  ${name(k)}: "${v}",`).join("\n")}\n} as const;\n/** Ukuran huruf, sudut, dan jarak. */\nexport const type = ${JSON.stringify(t.type)} as const;\nexport const radius = ${JSON.stringify(t.radius)} as const;\nexport const space = ${JSON.stringify(t.space)} as const;\n`);
console.log("src/assets.ts dan src/tokens.ts ditulis");
