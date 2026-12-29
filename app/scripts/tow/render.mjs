// Photographs the tow trucks and their street to public/tow, and writes where they stand to src/components/ui/tow-sheet.json. Needs Playwright with Chromium.
import { readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { trucks } from "../../src/game/tow.ts";
const { chromium } = createRequire(import.meta.url)("playwright"), at = (p) => new URL(p, import.meta.url), files = { "/tow/scene.js": "./scene.js", "/tow/parts.js": "./parts.js", "/towns/toys.js": "../towns/toys.js" };
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), page = await browser.newPage(); page.on("console", (m) => m.type() === "error" && console.log(m.text().slice(0, 600))); page.on("pageerror", (e) => console.log(String(e)));
await page.route("http://tow.local/**", async (route) => {
  const path = new URL(route.request().url()).pathname, js = async (file) => route.fulfill({ contentType: "text/javascript", body: await readFile(file) });
  if (path === "/") return route.fulfill({ contentType: "text/html", body: `<script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/addons/":"/three/examples/jsm/"}}</script><script type="module" src="/tow/scene.js"></script>` });
  return files[path] ? js(at(files[path])) : path.startsWith("/three/") ? js(at(`../../node_modules${path}`)) : route.fulfill({ status: 404 });
});
await page.goto("http://tow.local/"); await page.waitForFunction(() => window.ready, null, { timeout: 20000 });
const keep = (name, url) => writeFile(at(`../../public/tow/${name}.webp`), Buffer.from(url.split(",")[1], "base64"));
const { url, book } = await page.evaluate((p) => window.trucks(p), trucks.map((x) => x.paint)); await keep("trucks", url); await keep("street", await page.evaluate(() => window.street()));
await writeFile(at("../../src/components/ui/tow-sheet.json"), `${JSON.stringify(book)}\n`); await browser.close(); console.log("2 pictures written");
