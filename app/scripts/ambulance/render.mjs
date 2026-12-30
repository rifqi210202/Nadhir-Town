// Photographs the six ambulances and the yard of the hospital to public/ambulance, and writes how they lie on their sheet to src/components/ui/ambulance-sheet.json.
// Needs Playwright with Chromium. `cars` or `yard` makes only that one. OUT=/some/folder keeps the real ones as they are.
import { readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright"), at = (p) => new URL(p, import.meta.url), only = process.argv.slice(2), out = process.env.OUT ? new URL(`file://${process.env.OUT}/`) : at("../../public/ambulance/"), wants = (k) => !only.length || only.includes(k);
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), page = await browser.newPage(); page.on("console", (m) => m.type() === "error" && console.log(m.text().slice(0, 600))); page.on("pageerror", (e) => console.log(String(e)));
await page.route("http://ambulance.local/**", async (r) => {
  const path = new URL(r.request().url()).pathname;
  if (path === "/") return r.fulfill({ contentType: "text/html", body: `<script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/addons/":"/three/examples/jsm/"}}</script><script type="module" src="/ambulance/scene.js"></script>` });
  const file = /^\/(ambulance|cars|nascar|towns)\/[a-z-]+\.js$/.test(path) ? at(`..${path}`) : path.startsWith("/three/") ? at(`../../node_modules${path}`) : null;
  return file ? r.fulfill({ contentType: "text/javascript", body: await readFile(file) }) : r.fulfill({ status: 404 });
});
await page.goto("http://ambulance.local/"); await page.waitForFunction(() => window.ready, null, { timeout: 20000 });
const keep = (name, url) => writeFile(new URL(`${name}.webp`, out), Buffer.from(url.split(",")[1], "base64")); let n = 0;
const sheet = at("../../src/components/ui/ambulance-sheet.json"), book = JSON.parse(await readFile(sheet, "utf8").catch(() => "{}"));
if (wants("cars")) { const { url, book: cars } = await page.evaluate(() => window.cars()); await keep("cars", url); book.cars = cars; n++; }
if (wants("yard")) { const { url, ...yard } = await page.evaluate(() => window.yard()); await keep("yard", url); book.yard = yard; n++; }
if (!process.env.OUT) await writeFile(sheet, `${JSON.stringify(book, (_, v) => (typeof v === "number" ? Math.round(v * 1e4) / 1e4 : v))}\n`);
await browser.close(); console.log(`${n} ${n === 1 ? "picture" : "pictures"} written`);
