// Renders every car in models.js to public/cars. Needs Playwright with Chromium.
// Shop parts share sheets, and where each one lies on them is written to src/components/ui/car-sheets.json.
// `base` and every full run also write the map of the body for liveries; `skins` makes only those maps. After them come the
// patterns to draw a livery on, for all cars at once because one of them is made for all. `nets` makes only the patterns.
// `look` makes only the pictures of the car itself, quick enough to try out a shape.
// `plates` writes where the number plates are, to src/components/ui/car-plates.json, and makes no pictures.
// `wheels` writes where the wheels are, to src/components/ui/car-wheels.json, and makes no pictures.
// Add `rims` for only the shop rims, or `parts` for only body kits, lights with glass, and tires. More words pick cars or kinds:
// `node scripts/cars/render.mjs parts lights toyota-veloz-2022`. Several cars are drawn at once.
import { readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const at = (p) => new URL(p, import.meta.url);
const files = { "/scene.js": at("./scene.js"), "/build.js": at("./build.js"), "/models.js": at("./models.js"), "/veloz.js": at("./veloz.js"), "/panels.js": at("./panels.js"), "/nets.js": at("./nets.js") };
const browsers = [];   // pages of one browser share one drawing process, so each worker gets its own
const [mode, ...words] = process.argv.slice(2), kinds = ["body", "lights", "tires"].filter((k) => words.includes(k));
async function open() {
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }); browsers.push(browser);
const page = await browser.newPage();
page.on("console", (m) => m.type() === "error" && console.log(m.text().slice(0, 600)));
page.on("pageerror", (e) => console.log(String(e)));
await page.route("http://cars.local/**", async (route) => {
  const path = new URL(route.request().url()).pathname;
  if (path === "/") return route.fulfill({ contentType: "text/html", body: `<script type="importmap">{"imports":{"three":"/three/three.module.js"}}</script><script type="module" src="/scene.js"></script>` });
  const file = files[path] ?? (path.startsWith("/three/") ? at("../../node_modules/three/build/" + path.slice(7)) : null);
  return file ? route.fulfill({ contentType: "text/javascript", body: await readFile(file) }) : route.fulfill({ status: 404 });
});
await page.goto("http://cars.local/");
await page.waitForFunction(() => window.slugs, null, { timeout: 20000 });
return page;
}
const first = await open(), all = await first.evaluate(() => window.slugs), named = all.filter((s) => words.includes(s)), queue = [...(named.length ? named : all)]; let count = 0;
const book = at("../../src/components/ui/car-sheets.json"), sheets = JSON.parse(await readFile(book, "utf8").catch(() => "{}"));
const skinBook = at("../../src/components/ui/car-skins.json"), skins = JSON.parse(await readFile(skinBook, "utf8").catch(() => "{}")), mapped = !mode || mode === "base" || mode === "skins"; if (["nets", "plates", "wheels"].includes(mode)) queue.length = 0;
const work = async (page) => { for (let slug; (slug = queue.shift()); ) {
  if (mapped) { const { url, span } = await page.evaluate((s) => window.renderSkin(s), slug); skins[slug] = span; await writeFile(at(`../../public/cars/${slug}-skin.webp`), Buffer.from(url.split(",")[1], "base64")); count++; if (mode === "skins") continue; }
  for (const [name, made] of Object.entries(await page.evaluate(([s, m, k]) => (m === "parts" ? window.renderParts(s, k) : window.renderCar(s, m === "rims")), [slug, mode, kinds.length ? kinds : undefined]))) { const { url, ...place } = typeof made === "string" ? { url: made } : made; if (place.at) (sheets[slug] ??= {})[name.slice(slug.length + 1)] = place; await writeFile(at(`../../public/cars/${name}.webp`), Buffer.from(url.split(",")[1], "base64")); count++; } } };
const pages = [first, ...(await Promise.all([open(), open()]))]; await Promise.all(pages.map(work));
if (mapped || mode === "nets") {
  const parts = [], each = {}, left = [...all], keep = async (name, url) => { await writeFile(at(`../../public/cars/${name}.webp`), Buffer.from(url.split(",")[1], "base64")); count++; };
  await Promise.all(pages.map(async (page) => { for (let slug; (slug = left.shift()); ) { const made = await page.evaluate((s) => window.renderNets([s]), slug); parts.push(made.packed); Object.assign(each, made.at); await keep(`${slug}-net`, made.files[slug]); } }));
  const { url, book: shared } = await first.evaluate((p) => window.renderAnyNet(p), parts); await keep("net", url); await writeFile(at("../../src/components/ui/car-nets.json"), `{ ${Object.entries(shared).map(([k, v]) => `"${k}": ${JSON.stringify(v)}`).join(",\n")},\n"cars": {\n${all.map((k) => `"${k}": ${JSON.stringify(each[k])}`).join(",\n")}\n} }\n`);
}
if (!mode || mode === "base" || mode === "plates") { const found = await first.evaluate(() => Object.fromEntries(window.slugs.map((s) => [s, window.findPlates(s)]))); await writeFile(at("../../src/components/ui/car-plates.json"), `{\n${all.map((s) => `"${s}": ${JSON.stringify(found[s])}`).join(",\n")}\n}\n`); }
if (!mode || mode === "base" || mode === "wheels") { const found = await first.evaluate(() => Object.fromEntries(window.slugs.map((s) => [s, window.findWheels(s)]))); await writeFile(at("../../src/components/ui/car-wheels.json"), `{\n${all.map((s) => `"${s}": ${JSON.stringify(found[s])}`).join(",\n")}\n}\n`); }
await Promise.all(browsers.map((b) => b.close()));
// In the order of models.js, one sheet on a line, so a change of one car is a change of its own lines.
if (mapped) await writeFile(skinBook, `{\n${all.filter((s) => skins[s]).map((s) => `"${s}": ${JSON.stringify(skins[s])}`).join(",\n")}\n}\n`);
if (mode && !["skins", "nets", "plates", "wheels"].includes(mode)) await writeFile(book, `{\n${all.filter((s) => sheets[s]).map((s) => `"${s}": {\n${Object.keys(sheets[s]).sort().map((k) => `  "${k}": ${JSON.stringify(sheets[s][k])}`).join(",\n")}\n}`).join(",\n")}\n}\n`);
console.log(`${count} images written`);
