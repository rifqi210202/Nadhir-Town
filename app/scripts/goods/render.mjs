// Photographs everything the businesses sell to public/goods/goods.webp, in the order of `allGoods`. Needs Playwright with Chromium. OUT=/some/folder writes elsewhere.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { allGoods, SHEET } from "../../src/game/kiosk.ts";
const { chromium } = createRequire(import.meta.url)("playwright"), at = (p) => new URL(p, import.meta.url), out = process.env.OUT ? new URL(`file://${process.env.OUT}/`) : at("../../public/goods/"); await mkdir(out, { recursive: true });
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), page = await browser.newPage(); page.on("console", (m) => m.type() === "error" && console.log(m.text().slice(0, 600))); page.on("pageerror", (e) => console.log(String(e.stack ?? e)));
await page.route("http://goods.local/**", async (r) => {
  const path = new URL(r.request().url()).pathname;
  if (path === "/") return r.fulfill({ contentType: "text/html", body: `<script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/addons/":"/three/examples/jsm/"}}</script><script type="module" src="/goods/scene.js"></script>` });
  const file = /^\/(goods|audio|carwash|towns)\/[a-z-]+\.js$/.test(path) ? at(`..${path}`) : path.startsWith("/three/") ? at(`../../node_modules${path}`) : null;
  return file ? r.fulfill({ contentType: "text/javascript", body: await readFile(file) }) : r.fulfill({ status: 404 });
});
page.setDefaultTimeout(0); await page.goto("http://goods.local/"); await page.waitForFunction(() => window.ready, null, { timeout: 20000 });
const url = await page.evaluate(([list, n]) => window.goods(list, n), [allGoods.map((x) => [x.good.art, x.good.tint]), SHEET]); await writeFile(new URL("goods.webp", out), Buffer.from(url.split(",")[1], "base64")); await browser.close(); console.log(`${allGoods.length} goods`);
