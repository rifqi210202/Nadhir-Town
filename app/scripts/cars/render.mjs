// Renders every car in models.js to public/cars. Needs Playwright with Chromium.
import { readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const at = (p) => new URL(p, import.meta.url);
const files = { "/scene.js": at("./scene.js"), "/models.js": at("./models.js"), "/veloz.js": at("./veloz.js") };
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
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
await page.waitForFunction(() => window.slugs, null, { timeout: 10000 });
let count = 0;
for (const slug of await page.evaluate(() => window.slugs))
  for (const [name, url] of Object.entries(await page.evaluate((s) => window.renderCar(s), slug))) { await writeFile(at(`../../public/cars/${name}.webp`), Buffer.from(url.split(",")[1], "base64")); count++; }
await browser.close();
console.log(`${count} images written`);
