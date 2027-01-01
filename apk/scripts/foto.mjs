// Membuat foto tajam setiap mobil listrik, bensin, NASCAR, dan F1 dalam cat aslinya: assets/foto/*.webp dan src/native/foto-siap.ts. Tanpa ini HP harus memotret ratusan mobil 3D sendiri, dan Galeri mobil macet.
// Jalankan dari folder apk sesudah bentuk, cat, atau daftar mobilnya berubah: node scripts/foto.mjs            Hanya sebagian: node scripts/foto.mjs ev
import { mkdir, readdir, rm, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { evCars } from "../../app/src/game/ev.ts";
import { gasCars } from "../../app/src/game/ice.ts";
import { sportNew } from "../../app/src/game/sport.ts";
import { f1Model, f1Models } from "../../app/src/game/f1.ts";
import { stockModel, stockModels } from "../../app/src/game/nascar.ts";
const app = new URL("../../app/", import.meta.url).pathname, need = createRequire(app + "package.json"), { build } = need("esbuild"), { chromium } = createRequire(import.meta.url)("playwright"), here = new URL("../", import.meta.url).pathname, W = 640, H = 560;
const all = { ev: evCars, gas: gasCars, sport: sportNew, nascar: stockModels.map((id) => ({ id, paint: stockModel(id).livery.base })), f1: f1Models.map((id) => ({ id, paint: f1Model(id).livery.colors[0] })) }, cars = Object.entries(all).filter(([k]) => !process.argv[2] || k === process.argv[2]).flatMap(([, l]) => l).map((c) => [c.id, c.paint]);
const js = await build({ stdin: { contents: `export { shootCar } from "./scripts/cars/live.js";`, resolveDir: app }, bundle: true, write: false, format: "iife", globalName: "G", logLevel: "error" }); await mkdir(here + "assets/foto", { recursive: true });
let next = 0, size = 0; await Promise.all([0, 1, 2].map(async () => {
  const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), p = await b.newPage(); await p.addScriptTag({ content: js.outputFiles[0].text });
  while (next < cars.length) { const [model, paint] = cars[next++], url = await p.evaluate(async ([model, paint, w, h]) => { const big = await G.shootCar({ model, paint, lift: 0, film: null }, "show"), c = document.createElement("canvas"), g = c.getContext("2d"); c.width = w; c.height = h; g.imageSmoothingQuality = "high"; g.drawImage(big, 0, 0, w, h); return c.toDataURL("image/webp", 0.88); }, [model, paint, W, H]), file = Buffer.from(url.split(",")[1], "base64"); size += file.length; await writeFile(`${here}assets/foto/${model}.webp`, file); }
  await b.close();
}));
const known = new Map(Object.values(all).flat().map((c) => [c.id, c.paint])); for (const f of await readdir(here + "assets/foto")) if (!known.has(f.replace(/\.webp$/, ""))) await rm(here + "assets/foto/" + f);
const have = (await readdir(here + "assets/foto")).map((f) => f.replace(/\.webp$/, "")).sort();
await writeFile(here + "src/native/foto-siap.ts", `// Dibuat oleh scripts/foto.mjs, jangan diubah tangan. Mobil -> cat aslinya dan fotonya.\nexport const siap: Record<string, readonly [paint: string, foto: number]> = {\n${have.map((id) => `  ${JSON.stringify(id)}: [${JSON.stringify(known.get(id))}, require("../../assets/foto/${id}.webp")],`).join("\n")}\n};\n`);
console.log(`${cars.length} foto dibuat, ${Math.round(size / 1024)} KB, ${have.length} dari ${known.size} mobil ada`);
