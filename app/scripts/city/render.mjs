// Photographs the town for Places to visit: town.webp, town-small.webp (shown while the large one loads) and lots.webp in public/city. Needs Playwright with Chromium. OUT=/some/folder writes elsewhere.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { brands } from "../../src/game/ev.ts";
import { gasBrands } from "../../src/game/ice.ts";
import { sportDealers } from "../../src/game/sport.ts";
import { f1CarOf, f1Drivers, f1Model } from "../../src/game/f1.ts";
import { drivers } from "../../src/game/nascar.ts";
const { chromium } = createRequire(import.meta.url)("playwright"), at = (p) => new URL(p, import.meta.url), out = process.env.OUT ? new URL(`file://${process.env.OUT}/`) : at("../../public/city/"); await mkdir(out, { recursive: true });
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), page = await browser.newPage(); page.on("console", (m) => m.type() === "error" && console.log(m.text().slice(0, 600))); page.on("pageerror", (e) => console.log(String(e.stack ?? e).slice(0, 900)));
await page.route("http://city.local/**", async (r) => {
  const path = new URL(r.request().url()).pathname;
  if (path === "/") return r.fulfill({ contentType: "text/html", body: `<script type="importmap">{"imports":{"three":"/three/build/three.module.js"}}</script><script type="module" src="/city/scene.js"></script>` });
  const file = /^\/city\/[a-z-]+\.js$/.test(path) ? at(`..${path}`) : path.startsWith("/three/") ? at(`../../node_modules${path}`) : null;
  return file ? r.fulfill({ contentType: "text/javascript", body: await readFile(file) }) : r.fulfill({ status: 404 });
});
page.setDefaultTimeout(0); await page.goto("http://city.local/"); await page.waitForFunction(() => window.ready, null, { timeout: 20000 });
for (const name of process.argv[2] ? [process.argv[2]] : ["lots", "town"]) { const urls = await page.evaluate(([n, b, d, f, p, s]) => window[n](b, d, f, p, s), [name, brands.map(({ id, color }) => ({ id, color })), drivers.map(({ id, wall, livery }) => ({ id, wall, livery })), f1Drivers.map((x) => ({ id: x.id, helmet: x.helmet, colors: f1Model(f1CarOf(x.id)).livery.colors })), gasBrands.map(({ id, color }) => ({ id: id.slice(3), color })), sportDealers.map(({ id, color, electric, both }) => ({ id, color, electric, both }))]); for (const [i, url] of urls.entries()) { const file = `${name}${i ? "-small" : ""}.webp`, data = Buffer.from(url.split(",")[1], "base64"); await writeFile(new URL(file, out), data); console.log(file, Math.round(data.length / 1024), "KB"); } }
await browser.close();
