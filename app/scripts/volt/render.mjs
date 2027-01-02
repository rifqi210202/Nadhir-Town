// Photographs the car electrics shop to public/volt/station.webp, its tools to tools.webp and its lamps to lamps.webp, and writes where the bays are to src/components/ui/volt-sheet.json. Needs Playwright with Chromium. OUT=/some/folder writes elsewhere.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright"), at = (p) => new URL(p, import.meta.url), out = process.env.OUT ? new URL(`file://${process.env.OUT}/`) : at("../../public/volt/"); await mkdir(out, { recursive: true });
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), page = await browser.newPage(); page.on("console", (m) => m.type() === "error" && console.log(m.text().slice(0, 600))); page.on("pageerror", (e) => console.log(String(e.stack ?? e)));
await page.route("http://volt.local/**", async (r) => {
  const path = new URL(r.request().url()).pathname;
  if (path === "/") return r.fulfill({ contentType: "text/html", body: `<style>@font-face{font-family:"Lilita One";src:url(/font.woff2)}</style><p style="font-family:'Lilita One'">K</p><script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/addons/":"/three/examples/jsm/"}}</script><script type="module" src="/volt/scene.js"></script>` });
  if (path === "/font.woff2") return r.fulfill({ contentType: "font/woff2", body: await readFile(at("../../node_modules/@fontsource/lilita-one/files/lilita-one-latin-400-normal.woff2")) });
  const file = /^\/(volt|ac|audio|carwash|towns)\/[a-z-]+\.js$/.test(path) ? at(`..${path}`) : path.startsWith("/three/") ? at(`../../node_modules${path}`) : null;
  return file ? r.fulfill({ contentType: "text/javascript", body: await readFile(file) }) : r.fulfill({ status: 404 });
});
page.setDefaultTimeout(0); await page.goto("http://volt.local/"); await page.waitForFunction(() => window.ready, null, { timeout: 20000 }); await page.evaluate(() => document.fonts.ready);
const { url, ...book } = await page.evaluate(() => window.station()); await writeFile(new URL("station.webp", out), Buffer.from(url.split(",")[1], "base64"));
await writeFile(new URL("tools.webp", out), Buffer.from((await page.evaluate(() => window.tools())).url.split(",")[1], "base64"));
await writeFile(new URL("lamps.webp", out), Buffer.from((await page.evaluate(() => window.lampSheet())).url.split(",")[1], "base64"));
if (!process.env.OUT) await writeFile(at("../../src/components/ui/volt-sheet.json"), `${JSON.stringify(book, (_, v) => (typeof v === "number" ? Math.round(v * 1e4) / 1e4 : v))}\n`);
await browser.close(); console.log("3 pictures written");
