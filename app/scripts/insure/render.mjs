// Photographs the mascots of the six insurance companies and Insurance Tower to public/insure. Needs Playwright with Chromium. OUT=/some/folder keeps the real ones as they are.
import { readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright"), at = (p) => new URL(p, import.meta.url), out = process.env.OUT ? new URL(`file://${process.env.OUT}/`) : at("../../public/insure/");
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), page = await browser.newPage(); page.on("console", (m) => m.type() === "error" && console.log(m.text().slice(0, 600))); page.on("pageerror", (e) => console.log(String(e)));
await page.route("http://insure.local/**", async (r) => {
  const path = new URL(r.request().url()).pathname;
  if (path === "/") return r.fulfill({ contentType: "text/html", body: `<script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/addons/":"/three/examples/jsm/"}}</script><script type="module" src="/insure/scene.js"></script>` });
  const file = /^\/(insure|towns)\/[a-z-]+\.js$/.test(path) ? at(`..${path}`) : path.startsWith("/three/") ? at(`../../node_modules${path}`) : null;
  return file ? r.fulfill({ contentType: "text/javascript", body: await readFile(file) }) : r.fulfill({ status: 404 });
});
await page.goto("http://insure.local/"); await page.waitForFunction(() => window.ready, null, { timeout: 20000 });
for (const name of ["mascots", "hall"]) { const { url } = await page.evaluate((n) => window[n](), name); await writeFile(new URL(`${name}.webp`, out), Buffer.from(url.split(",")[1], "base64")); }
await browser.close(); console.log("2 pictures written");
