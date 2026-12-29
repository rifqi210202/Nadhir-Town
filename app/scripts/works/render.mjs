// Photographs the business garage to public/works/hall.webp, and writes where its places are to src/components/ui/work-sheet.json. Needs Playwright with Chromium.
import { readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright"), at = (p) => new URL(p, import.meta.url), out = process.env.OUT ? new URL(`file://${process.env.OUT}/`) : at("../../public/works/");
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), page = await browser.newPage(); page.on("console", (m) => m.type() === "error" && console.log(m.text().slice(0, 600))); page.on("pageerror", (e) => console.log(String(e)));
await page.route("http://works.local/**", async (r) => {
  const path = new URL(r.request().url()).pathname;
  if (path === "/") return r.fulfill({ contentType: "text/html", body: `<script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/addons/":"/three/examples/jsm/"}}</script><script type="module" src="/works/hall.js"></script>` });
  const file = /^\/(works|towns)\/[a-z-]+\.js$/.test(path) ? at(`..${path}`) : path.startsWith("/three/") ? at(`../../node_modules${path}`) : null;
  return file ? r.fulfill({ contentType: "text/javascript", body: await readFile(file) }) : r.fulfill({ status: 404 });
});
await page.goto("http://works.local/"); await page.waitForFunction(() => window.ready, null, { timeout: 20000 });
const { url, ...book } = await page.evaluate(() => window.hall()); await writeFile(new URL("hall.webp", out), Buffer.from(url.split(",")[1], "base64"));
if (!process.env.OUT) await writeFile(at("../../src/components/ui/work-sheet.json"), `${JSON.stringify(book, (_, v) => (typeof v === "number" ? Math.round(v * 1e4) / 1e4 : v))}\n`);
await browser.close(); console.log("1 picture written");
