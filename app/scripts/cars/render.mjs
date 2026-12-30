// Renders every car in models.js to public/cars. Needs Playwright with Chromium.
// Shop parts share sheets, and where each one lies on them is written to src/components/ui/car-sheets.json.
// `base` and every full run also write the map of the body for liveries; `skins` makes only those maps. After them come the
// patterns to draw a livery on, for all cars at once because one of them is made for all. `nets` makes only the patterns.
// `look` makes only the pictures of the car itself, quick enough to try out a shape.
// `plates` writes where the number plates are, to src/components/ui/car-plates.json, and makes no pictures.
// `wheels` writes where the wheels are, to src/components/ui/car-wheels.json, and makes no pictures.
// `stock` makes flat-nascar.webp, the same for the stock cars of scripts/nascar.
// `flat` makes the sheets for a browser without a graphics card, see shell.js: always all cars, because they share them. A full run and `base` make them as well.
// `molds` makes the rims from the table in rims.js, once for all cars, the close-ups of all rims and tires, and src/components/ui/car-rims.json: quick, for a new rim or tire.
// Add `rims` for only the shop rims, or `parts` for only body kits, lights with glass, and tires. More words pick cars or kinds:
// `node scripts/cars/render.mjs parts lights toyota-veloz-2022`. Several cars are drawn at once.
import { readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { CELL, COLS, PER } from "./cells.js";
const { chromium } = createRequire(import.meta.url)("playwright");
const at = (p) => new URL(p, import.meta.url);
// One file for the browser: some of these modules read the rules of the game, which are TypeScript.
const { build: pack } = createRequire(import.meta.url)("esbuild"), scene = (await pack({ entryPoints: [at("./scene.js").pathname], bundle: true, write: false, format: "esm", logLevel: "error" })).outputFiles[0].text;
const browsers = [];   // pages of one browser share one drawing process, so each worker gets its own
const [mode, ...words] = process.argv.slice(2), kinds = ["body", "lights", "tires"].filter((k) => words.includes(k));
async function open() {
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }); browsers.push(browser);
const page = await browser.newPage();
page.on("console", (m) => m.type() === "error" && console.log(m.text().slice(0, 600)));
page.on("pageerror", (e) => console.log(String(e)));
await page.route("http://cars.local/**", async (route) => {
  const path = new URL(route.request().url()).pathname;
  if (path === "/") return route.fulfill({ contentType: "text/html", body: `<script type="module" src="/scene.js"></script>` });
  return path === "/scene.js" ? route.fulfill({ contentType: "text/javascript", body: scene }) : route.fulfill({ status: 404 });
});
await page.goto("http://cars.local/");
await page.waitForFunction(() => window.slugs, null, { timeout: 20000 });
return page;
}
const first = await open(), all = await first.evaluate(() => window.slugs), named = all.filter((s) => words.includes(s)), queue = [...(named.length ? named : all)]; let count = 0;
const book = at("../../src/components/ui/car-sheets.json"), sheets = JSON.parse(await readFile(book, "utf8").catch(() => "{}"));
const skinBook = at("../../src/components/ui/car-skins.json"), skins = JSON.parse(await readFile(skinBook, "utf8").catch(() => "{}")), mapped = !mode || mode === "base" || mode === "skins"; if (["nets", "plates", "wheels", "flat", "molds", "stock"].includes(mode)) queue.length = 0;
// The maps and parts of all cars together do not fit in 16 GB, so a page starts afresh after a few cars.
const afresh = async (page) => { await page.reload(); await page.waitForFunction(() => window.slugs, null, { timeout: 20000 }); };
const work = async (page) => { let done = 0; for (let slug; (slug = queue.shift()); ) {
  if (done++ && done % 4 === 1) await afresh(page);
  if (mapped) { const { url, span } = await page.evaluate((s) => window.renderSkin(s), slug); skins[slug] = span; await writeFile(at(`../../public/cars/${slug}-skin.webp`), Buffer.from(url.split(",")[1], "base64")); count++; if (mode === "skins") continue; }
  for (const [name, made] of Object.entries(await page.evaluate(([s, m, k]) => (m === "parts" ? window.renderParts(s, k) : window.renderCar(s, m === "rims")), [slug, mode, kinds.length ? kinds : undefined]))) { const { url, ...place } = typeof made === "string" ? { url: made } : made; if (place.at) (sheets[slug] ??= {})[name.slice(slug.length + 1)] = place; await writeFile(at(`../../public/cars/${name}.webp`), Buffer.from(url.split(",")[1], "base64")); count++; } } };
const pages = [first, ...(await Promise.all([open(), open()]))]; await Promise.all(pages.map(work));
await Promise.all(pages.map(afresh));
if (mapped || mode === "nets") {
  const parts = [], each = {}, left = [...all], keep = async (name, url) => { await writeFile(at(`../../public/cars/${name}.webp`), Buffer.from(url.split(",")[1], "base64")); count++; };
  await Promise.all(pages.map(async (page) => { for (let slug; (slug = left.shift()); ) { const made = await page.evaluate((s) => window.renderNets([s]), slug); parts.push(made.packed); Object.assign(each, made.at); await keep(`${slug}-net`, made.files[slug]); } }));
  const { url, book: shared } = await first.evaluate((p) => window.renderAnyNet(p), parts); await keep("net", url); await writeFile(at("../../src/components/ui/car-nets.json"), `{ ${Object.entries(shared).map(([k, v]) => `"${k}": ${JSON.stringify(v)}`).join(",\n")},\n"cars": {\n${all.map((k) => `"${k}": ${JSON.stringify(each[k])}`).join(",\n")}\n} }\n`);
}
if (!mode || mode === "base" || mode === "plates") { const found = await first.evaluate(() => Object.fromEntries(window.slugs.map((s) => [s, window.findPlates(s)]))); await writeFile(at("../../src/components/ui/car-plates.json"), `{\n${all.map((s) => `"${s}": ${JSON.stringify(found[s])}`).join(",\n")}\n}\n`); }
if (!mode || mode === "base" || mode === "wheels") { const found = await first.evaluate(() => Object.fromEntries(window.slugs.map((s) => [s, window.findWheels(s)]))); await writeFile(at("../../src/components/ui/car-wheels.json"), `{\n${all.map((s) => `"${s}": ${JSON.stringify(found[s])}`).join(",\n")}\n}\n`); }
const save = async (name, url) => { await writeFile(at(`../../public/cars/${name}.webp`), Buffer.from(url.split(",")[1], "base64")); count++; };
if (!mode || mode === "base" || mode === "molds") {
  for (const [name, url] of Object.entries(await first.evaluate(() => window.renderMolds()))) await save(name, url);
  const { ref, cars } = await first.evaluate(() => window.findRims()); await writeFile(at("../../src/components/ui/car-rims.json"), `{ "ref": ${JSON.stringify(ref)}, "cars": {\n${all.map((s) => `"${s}": ${JSON.stringify(cars[s])}`).join(",\n")}\n} }\n`);
}
if (!mode || mode === "base" || mode === "flat" || mode === "molds") await save("flat-wheels", await first.evaluate(async (s) => { const p = new Image(); p.src = window.renderFlat(s, true); await p.decode(); const o = document.createElement("canvas"); o.width = p.width; o.height = p.height; o.getContext("2d").drawImage(p, 0, 0); return o.toDataURL("image/webp", 0.86); }, all[0]));
if (!mode || mode === "base" || mode === "flat") {
  await Promise.all(pages.map(afresh)); const cells = {}, left = [...all]; await Promise.all(pages.map(async (page) => { for (let slug; (slug = left.shift()); ) cells[slug] = await page.evaluate((s) => window.renderFlat(s), slug); }));
  for (let n = 0; n * PER < all.length; n++) { const url = await first.evaluate(async ([list, [w, h], cols]) => { const o = document.createElement("canvas"); o.width = w * cols; o.height = h * Math.ceil(list.length / cols); const x = o.getContext("2d"); for (let i = 0; i < list.length; i++) { if (!list[i]) continue; const p = new Image(); p.src = list[i]; await p.decode(); x.drawImage(p, (i % cols) * w, Math.floor(i / cols) * h); } return o.toDataURL("image/webp", 0.86); }, [["", ...all.slice(n * PER, (n + 1) * PER).map((s) => cells[s])], CELL, COLS]); await writeFile(at(`../../public/cars/flat-${n + 1}.webp`), Buffer.from(url.split(",")[1], "base64")); count++; }
  await writeFile(at("../../src/components/ui/car-flat.json"), JSON.stringify(all) + "\n");
}
// The stock cars, only when asked for: they do not change with the others.
if (mode === "stock") {
  const cells = []; for (const slug of ["nc-camaro", "nc-mustang", "nc-camry", "nc-ram", "nc-camaro-gold"]) cells.push(await first.evaluate((s) => window.renderFlat(s), slug));
  await save("flat-nascar", await first.evaluate(async ([list, [w, h], cols]) => { const o = document.createElement("canvas"); o.width = w * cols; o.height = h * Math.ceil(list.length / cols); const x = o.getContext("2d"); for (let i = 0; i < list.length; i++) { if (!list[i]) continue; const p = new Image(); p.src = list[i]; await p.decode(); x.drawImage(p, (i % cols) * w, Math.floor(i / cols) * h); } return o.toDataURL("image/webp", 0.86); }, [["", ...cells], CELL, COLS]));
}
await Promise.all(browsers.map((b) => b.close()));
// In the order of models.js, one sheet on a line, so a change of one car is a change of its own lines.
if (mapped) await writeFile(skinBook, `{\n${all.filter((s) => skins[s]).map((s) => `"${s}": ${JSON.stringify(skins[s])}`).join(",\n")}\n}\n`);
if (mode && !["skins", "nets", "plates", "wheels", "flat", "molds", "stock"].includes(mode)) await writeFile(book, `{\n${all.filter((s) => sheets[s]).map((s) => `"${s}": {\n${Object.keys(sheets[s]).sort().map((k) => `  "${k}": ${JSON.stringify(sheets[s][k])}`).join(",\n")}\n}`).join(",\n")}\n}\n`);
console.log(`${count} images written`);
