// Photographs the engine bench to public/bench: the parts in the box, and every engine bare and whole. Needs Playwright with Chromium.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright"), at = (p) => new URL(p, import.meta.url), files = { "/scene.js": "./scene.js", "/live.js": "./live.js", "/parts.js": "./parts.js" };
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), page = await browser.newPage(); page.on("console", (m) => m.type() === "error" && console.log(m.text().slice(0, 600))); page.on("pageerror", (e) => console.log(String(e)));
await page.route("http://bench.local/**", async (route) => {
  const path = new URL(route.request().url()).pathname, js = async (file) => route.fulfill({ contentType: "text/javascript", body: await readFile(file) });
  if (path === "/") return route.fulfill({ contentType: "text/html", body: `<script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/addons/":"/three/examples/jsm/"}}</script><script type="module" src="/scene.js"></script>` });
  return files[path] ? js(at(files[path])) : path.startsWith("/three/") ? js(at(`../../node_modules${path}`)) : route.fulfill({ status: 404 });
});
await page.goto("http://bench.local/"); await page.waitForFunction(() => window.ready, null, { timeout: 20000 });
const keep = (name, url) => writeFile(at(`../../public/bench/${name}.webp`), Buffer.from(url.split(",")[1], "base64"));
await mkdir(at("../../public/bench/"), { recursive: true });
if (process.argv[2] === "look") { const [, , , id, on, yaw, tilt, out] = process.argv; await writeFile(out, Buffer.from((await page.evaluate((a) => window.look(...a), [id, on ? on.split(",") : [], +yaw, +tilt, 700, 560])).split(",")[1], "base64")); }   // for trying out a shape: look i4 crank,pistons -28 24 /some/file.jpg
else { await keep("parts", await page.evaluate(() => window.partSheet())); await keep("engines", await page.evaluate(() => window.engineSheet())); console.log("2 pictures written"); }
await browser.close();
