// Photographs the car audio shop to public/audio/station.webp and all its gear to public/audio/gear.webp, and writes where the bays are to src/components/ui/audio-sheet.json. Needs Playwright with Chromium. OUT=/some/folder writes elsewhere; `room` or `gears` makes only one of the two.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { brands } from "../../src/game/audio.ts";
const { chromium } = createRequire(import.meta.url)("playwright"), at = (p) => new URL(p, import.meta.url), out = process.env.OUT ? new URL(`file://${process.env.OUT}/`) : at("../../public/audio/"); await mkdir(out, { recursive: true });
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), page = await browser.newPage(); page.on("console", (m) => m.type() === "error" && console.log(m.text().slice(0, 600))); page.on("pageerror", (e) => console.log(String(e.stack ?? e)));
await page.route("http://audio.local/**", async (r) => {
  const path = new URL(r.request().url()).pathname;
  if (path === "/") return r.fulfill({ contentType: "text/html", body: `<style>@font-face{font-family:"Lilita One";src:url(/font.woff2)}</style><p style="font-family:'Lilita One'">K</p><script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/addons/":"/three/examples/jsm/"}}</script><script type="module" src="/audio/scene.js"></script>` });
  if (path === "/font.woff2") return r.fulfill({ contentType: "font/woff2", body: await readFile(at("../../node_modules/@fontsource/lilita-one/files/lilita-one-latin-400-normal.woff2")) });
  const file = /^\/(audio|carwash|towns)\/[a-z-]+\.js$/.test(path) ? at(`..${path}`) : path.startsWith("/three/") ? at(`../../node_modules${path}`) : null;
  return file ? r.fulfill({ contentType: "text/javascript", body: await readFile(file) }) : r.fulfill({ status: 404 });
});
page.setDefaultTimeout(0); await page.goto("http://audio.local/"); await page.waitForFunction(() => window.ready, null, { timeout: 20000 }); await page.evaluate(() => document.fonts.ready);
const only = process.argv[2], write = (name, url) => writeFile(new URL(name, out), Buffer.from(url.split(",")[1], "base64"));
if (only !== "gears") { const { url, ...book } = await page.evaluate(() => window.room()); await write("station.webp", url); if (!process.env.OUT) await writeFile(at("../../src/components/ui/audio-sheet.json"), `${JSON.stringify(book, (_, v) => (typeof v === "number" ? Math.round(v * 1e4) / 1e4 : v))}\n`); console.log("the room"); }
if (only !== "room") { await write("gear.webp", (await page.evaluate((b) => window.gears(b), brands.map(({ color, tier }) => ({ color, tier })))).url); console.log("the gear"); }
await browser.close();
