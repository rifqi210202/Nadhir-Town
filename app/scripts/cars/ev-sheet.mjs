// Writes public/cars/ev.webp: every electric car in its first paint, small, in the order of evCars. The page shows it until the sharp picture is taken.
// node scripts/cars/ev-sheet.mjs, after a change to ev.js, ev-face.js or the list in src/game/ev.ts.
import { writeFile } from "node:fs/promises";
import { build } from "esbuild";
import { createRequire } from "node:module";
import { EV_SHEET, evCars } from "../../src/game/ev.ts";
const { chromium } = createRequire(import.meta.url)("playwright");
const root = new URL("../../", import.meta.url).pathname, { cols, w, h } = EV_SHEET, js = await build({ stdin: { contents: `export { shootCar } from "./scripts/cars/live.js";`, resolveDir: root }, bundle: true, write: false, format: "iife", globalName: "G", logLevel: "error" });
const part = async (from, to) => { const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), p = await b.newPage(); await p.addScriptTag({ content: js.outputFiles[0].text });
  const out = await p.evaluate(async ([list, w, h]) => { const urls = []; for (const [model, paint] of list) { const big = await G.shootCar({ model, paint, lift: 0, film: null }, "show"), c = document.createElement("canvas"), g = c.getContext("2d"); c.width = w; c.height = h; g.imageSmoothingQuality = "high"; g.drawImage(big, 0, 0, w, h); urls.push(c.toDataURL("image/png")); } return urls; }, [evCars.slice(from, to).map((c) => [c.id, c.paint]), w, h]); await b.close(); return out; };
const third = Math.ceil(evCars.length / 3), shots = (await Promise.all([0, 1, 2].map((i) => part(i * third, (i + 1) * third)))).flat(), b = await chromium.launch(), p = await b.newPage();
const url = await p.evaluate(async ([shots, cols, w, h]) => { const c = document.createElement("canvas"), g = c.getContext("2d"); c.width = cols * w; c.height = Math.ceil(shots.length / cols) * h; for (const [i, s] of shots.entries()) { const m = new Image(); m.src = s; await m.decode(); g.drawImage(m, (i % cols) * w, Math.floor(i / cols) * h); } return c.toDataURL("image/webp", 0.86); }, [shots, cols, w, h]);
await b.close(); const file = Buffer.from(url.split(",")[1], "base64"); await writeFile(root + "public/cars/ev.webp", file); console.log(`${shots.length} cars, ${Math.round(file.length / 1024)} KB`);
