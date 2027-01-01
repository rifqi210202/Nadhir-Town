// Writes public/cars/ev.webp: every electric car in its first paint, small, in the order of evCars. The page shows it until the sharp picture is taken.
// node scripts/cars/ev-sheet.mjs, after a change to ev.js, ev-face.js or the list in src/game/ev.ts.
// node scripts/cars/ev-sheet.mjs nascar writes public/cars/nascar.webp: every stock car, in the order of stockModels in src/game/nascar.ts. Run it after a change in scripts/nascar.
// node scripts/cars/ev-sheet.mjs f1 does the same for the formula cars: public/cars/f1.webp, after a change in scripts/f1.
// node scripts/cars/ev-sheet.mjs gas does the same for the petrol cars of the dealers: public/cars/gas.webp, after a change to gas.js, gas-face.js or the list in src/game/ice.ts.
// node scripts/cars/ev-sheet.mjs sport does the same for the cars that came with the sports car dealers: public/cars/sport.webp, in the order of sportNew in src/game/sport.ts.
import { writeFile } from "node:fs/promises";
import { build } from "esbuild";
import { createRequire } from "node:module";
import { EV_SHEET, evCars as electric } from "../../src/game/ev.ts";
import { gasCars } from "../../src/game/ice.ts";
import { sportNew } from "../../src/game/sport.ts";
import { f1Models } from "../../src/game/f1.ts";
import { stockModel, stockModels } from "../../src/game/nascar.ts";
const name = ["nascar", "f1", "gas", "sport"].includes(process.argv[2]) ? process.argv[2] : "ev", evCars = name === "ev" ? electric : name === "gas" ? gasCars : name === "sport" ? sportNew : name === "f1" ? f1Models.map((id) => ({ id, paint: "#ffffff" })) : stockModels.map((id) => ({ id, paint: stockModel(id).livery.base }));
const { chromium } = createRequire(import.meta.url)("playwright");
const root = new URL("../../", import.meta.url).pathname, { cols, w, h } = EV_SHEET, js = await build({ stdin: { contents: `export { shootCar } from "./scripts/cars/live.js";`, resolveDir: root }, bundle: true, write: false, format: "iife", globalName: "G", logLevel: "error" });
const part = async (from, to) => { const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), p = await b.newPage(); await p.addScriptTag({ content: js.outputFiles[0].text });
  const out = await p.evaluate(async ([list, w, h]) => { const urls = []; for (const [model, paint] of list) { const big = await G.shootCar({ model, paint, lift: 0, film: null }, "show"), c = document.createElement("canvas"), g = c.getContext("2d"); c.width = w; c.height = h; g.imageSmoothingQuality = "high"; g.drawImage(big, 0, 0, w, h); urls.push(c.toDataURL("image/png")); } return urls; }, [evCars.slice(from, to).map((c) => [c.id, c.paint]), w, h]); await b.close(); return out; };
const third = Math.ceil(evCars.length / 3), shots = (await Promise.all([0, 1, 2].map((i) => part(i * third, (i + 1) * third)))).flat(), b = await chromium.launch(), p = await b.newPage();
const url = await p.evaluate(async ([shots, cols, w, h]) => { const c = document.createElement("canvas"), g = c.getContext("2d"); c.width = cols * w; c.height = Math.ceil(shots.length / cols) * h; for (const [i, s] of shots.entries()) { const m = new Image(); m.src = s; await m.decode(); g.drawImage(m, (i % cols) * w, Math.floor(i / cols) * h); } return c.toDataURL("image/webp", 0.86); }, [shots, cols, w, h]);
await b.close(); const file = Buffer.from(url.split(",")[1], "base64"); await writeFile(root + `public/cars/${name}.webp`, file); console.log(`${shots.length} cars, ${Math.round(file.length / 1024)} KB`);
