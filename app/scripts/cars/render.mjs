// Renders every car in models.js to public/cars. Needs Playwright with Chromium.
// Add `rims` for only the shop rims, or `parts` for only body kits, lights, tires and glass. More words pick cars or kinds:
// `node scripts/cars/render.mjs parts lights toyota-veloz-2022`. Several cars are drawn at once.
import { readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const at = (p) => new URL(p, import.meta.url);
const files = { "/scene.js": at("./scene.js"), "/build.js": at("./build.js"), "/models.js": at("./models.js"), "/veloz.js": at("./veloz.js"), "/panels.js": at("./panels.js") };
const browsers = [];   // pages of one browser share one drawing process, so each worker gets its own
const [mode, ...words] = process.argv.slice(2), kinds = ["body", "lights", "tires", "glass"].filter((k) => words.includes(k));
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
const first = await open(), all = await first.evaluate(() => window.slugs), named = all.filter((s) => words.includes(s)), queue = named.length ? named : all; let count = 0;
const work = async (page) => { for (let slug; (slug = queue.shift()); )
  for (const [name, url] of Object.entries(await page.evaluate(([s, m, k]) => (m === "parts" ? window.renderParts(s, k) : window.renderCar(s, m === "rims")), [slug, mode, kinds.length ? kinds : undefined]))) { await writeFile(at(`../../public/cars/${name}.webp`), Buffer.from(url.split(",")[1], "base64")); count++; } };
await Promise.all([work(first), ...(await Promise.all([open(), open()])).map(work)]);
await Promise.all(browsers.map((b) => b.close()));
console.log(`${count} images written`);
